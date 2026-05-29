import { Body, Controller, Post, Req } from '@nestjs/common';
import { AgentsService } from './agents.service';
import { CreateAgentDto } from './agents.dto';
import { ResponseMessage, User } from '../decorator/customize';

@Controller('agents')
export class AgentsController {
  constructor(private readonly agentsService: AgentsService) {
  }

  @ResponseMessage("Create Agent")
  @Post("create")
  async createAgent(
    @Body() createAgentDto: CreateAgentDto,
    @User() user: any,
  ): Promise<any>{
    return this.agentsService.createRemoteAgentInstance(user.userId, createAgentDto)
  }
}
