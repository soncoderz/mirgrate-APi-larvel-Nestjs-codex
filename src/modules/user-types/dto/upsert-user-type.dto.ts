import { IsOptional, IsString } from 'class-validator';

export class UpsertUserTypeDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;
}
