import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { UpdateClaimDto } from './dto/update-claim.dto';
import { AddFeedbackDto } from './dto/add-feedback.dto';
import { CreateInternalCommentDto } from './dto/create-internal-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('claims')
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Post(':id/feedback')
  addFeedback(@Param('id') id: string, @Body() addFeedbackDto: AddFeedbackDto) {
      return this.claimsService.addFeedback(id, addFeedbackDto);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/comments')
  addInternalComment(@Param('id') id: string, @Body() createCommentDto: CreateInternalCommentDto, @Request() req) {
      return this.claimsService.addInternalComment(id, req.user.userId, createCommentDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/comments')
  getInternalComments(@Param('id') id: string) {
      return this.claimsService.getInternalComments(id);
  }

  @Post()
  create(@Body() createClaimDto: CreateClaimDto) {
    return this.claimsService.create(createClaimDto);
  }

  @Get()
  findAll() {
    return this.claimsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.claimsService.findOne(id);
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
