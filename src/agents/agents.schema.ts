import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

@Schema({timestamps:true})
export class Agent extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({required: true, index: true})
  userId: string;

  @Prop({ required: true, unique: true })
  gcpAgentId: string;

  @Prop({type: Object})
  adkConfig: Record<string, any>;

  @Prop()
  googleEndpoint: string;
}

export const AgentSchema = SchemaFactory.createForClass(Agent);