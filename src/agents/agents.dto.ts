import { IsNotEmpty, IsEnum, IsString, IsArray, IsOptional } from "class-validator";

class AgentTemplate{
  GEMINI_3_1_FLASH_LITE = 'GEMINI_3_1_FLASH_LITE';
  GEMINI_3_1_PRO = 'GEMINI_3_1_PRO';
}

export class CreateAgentDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsEnum(AgentTemplate)
  @IsNotEmpty()
  model: AgentTemplate;

  @IsString()
  @IsNotEmpty()
  systemPrompt: string;

  @IsArray()
  @IsOptional()
  @IsString({each: true})
  enabledTools : string[]
}