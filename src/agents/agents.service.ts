import { ConfigService } from '@nestjs/config';
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Agent } from './agents.schema';
import { CreateAgentDto } from './agents.dto';
import { Logger } from '@nestjs/common';
import { AgentsClient } from '@google-cloud/dialogflow-cx';

@Injectable()
export class AgentsService {
  private readonly logger = new Logger(AgentsService.name);
  private agentsClient: AgentsClient;
  private projectId: string;
  private location: string;
  constructor(
    @InjectModel(Agent.name) private readonly agentModel: Model<Agent>,
    private configService: ConfigService
  ) {
    this.projectId = this.configService.get<string>('GOOGLE_CLOUD_PROJECT')!;
    this.location = this.configService.get<string>('AGENT_LOCATION',"asia-east1")!;
    
    this.agentsClient = new AgentsClient({
      apiEndpoint: `${this.location}-dialogflow.googleapis.com`,
    })
  }

  async createRemoteAgentInstance(userId: string, dto: CreateAgentDto,): Promise<any>{
    //1. Định nghĩa đường dẫn cha (Parent Resource Path) theo chuẩn GCP
    const parentPath = this.agentsClient.locationPath(this.projectId, this.location);
  
    //2. Map Payload từ DTO của User sang Schema của Agent
    const agentPayload = {
      displayName: dto.name,
      description: dto.description,
      defaultLanguageCode: 'vi',
      timeZone: 'Asia/Ho_Chi_Minh',
    }

    try {
      this.logger.log(`Đang gọi GCP SDK để tạo Agent cho User ${userId}...`);
      //3 Gọi hàm từ SDK (trả về một Promise, không cần xử lý RxJS Observable phức tạp)
      const [gcpAgentResponce]= await this.agentsClient.createAgent({
        parent: parentPath,
        agent: agentPayload,
      });

      this.logger.log(`Tạo Agent trên GCP thành công!`);
      // tách lấy Agent ID cuối cùng từ chuỗi dạng"projects/.../locations/.../agents/..."
      const gcpAgentId = gcpAgentResponce.name!.split('/').pop()!;

      await this.saveAgentToDatabase(gcpAgentId, dto, gcpAgentResponce,userId);
      return {
        message: "Created Agent Success!",
        data: {
          userId,
          gcpAgentId,
          gcpFullResourceName: gcpAgentResponce.name!,
        }
      };
    } catch (error) {
      this.logger.error(`Lỗi SDK khi toạ Agent ${(error as Error).message}`);
      throw new InternalServerErrorException('Không thể tạo Agent trên GCP');
    }
  }

  async saveAgentToDatabase(gcpAgentId: string, dto: CreateAgentDto, gcpAgentResponse: any,userId: string): Promise<any> {
    const existAgent = await this.agentModel.findOne({
      gcpAgentId: gcpAgentId
    }) 

    if (existAgent){
      this.logger.warn(`Agent với ID ${gcpAgentId} đã tồn tại trong database`);
      throw new InternalServerErrorException('Agent đã tồn tại trong database');
    }

    try {
      const newAgent = await this.agentModel.create({
        name: dto.name,
        userId: userId,
        gcpAgentId: gcpAgentId,
        adkConfig: {
          model: dto.model,
          description: dto.description,
          systemPrompt: dto.systemPrompt,
          enabledTools: dto.enabledTools,
        },
        googleEndpoint:gcpAgentResponse.name
      })
      this.logger.log(`Đã lưu Agent vào database thành công!`);
      return newAgent;
    } catch (error) {
      this.logger.error(`Lỗi khi lưu Agent vào database ${(error as Error).message}`);
      throw new InternalServerErrorException('Không thể lưu Agent vào database');
    }
  }
}