import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query } from '@nestjs/common';
import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { AddFeedbackDto } from './dto/add-feedback.dto';
import { CreateInternalCommentDto } from './dto/create-internal-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

import { ClaimsMapper } from './claims.mapper';
import { UserRole } from '../users/entities/user.entity';

@Controller('claims')
export class ClaimsController {
  constructor(
    private readonly claimsService: ClaimsService,
    private readonly claimsMapper: ClaimsMapper
  ) {}

  @Post(':id/feedback')
  addFeedback(@Param('id') id: string, @Body() addFeedbackDto: AddFeedbackDto) {
      return this.claimsService.addFeedback(id, addFeedbackDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.AGENT, UserRole.SUPERVISOR)
  @Post(':id/comments')
  addInternalComment(@Param('id') id: string, @Body() createCommentDto: CreateInternalCommentDto, @Request() req) {
      return this.claimsService.addInternalComment(id, req.user.userId, createCommentDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.AGENT, UserRole.SUPERVISOR)
  @Get(':id/comments')
  getInternalComments(@Param('id') id: string) {
      return this.claimsService.getInternalComments(id);
  }

  @Post()
  create(@Body() createClaimDto: CreateClaimDto) {
    return this.claimsService.create(createClaimDto);
  }

  @Get()
  findAll(@Query() query: any) {
    return this.claimsService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const claim = await this.claimsService.findOne(id);
    
    // Default to Client view if not authenticated or if role is Client
    if (!req.user || req.user.role === UserRole.CLIENT) {
        return this.claimsMapper.toClientDto(claim);
    }
    return claim;
  }

  @Get(':id/history')
  getHistory(@Param('id') id: string) {
      return this.claimsService.getHistory(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateClaimDto: UpdateClaimDto) {
    return this.claimsService.update(id, updateClaimDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.claimsService.remove(id);
  }
}
