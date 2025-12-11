import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query, ForbiddenException } from '@nestjs/common';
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  async addFeedback(@Param('id') id: string, @Body() addFeedbackDto: AddFeedbackDto, @Request() req) {
      if (req.user.role === UserRole.CLIENT) {
          const claim = await this.claimsService.findOne(id);
          
          // User ID is the Client ID
          const clientId = req.user.userId;
          
          // claim.client is an ObjectId (unless populated). We compare strings.
          const claimClientId = (claim.client as any)._id ? (claim.client as any)._id.toString() : claim.client.toString();
          
          if (!clientId || claimClientId !== clientId) {
              throw new ForbiddenException('You can only leave feedback on your own claims');
          }
      }
      return this.claimsService.addFeedback(id, req.user.userId, addFeedbackDto);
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
  @UseGuards(JwtAuthGuard, RolesGuard)
  async create(@Body() createClaimDto: CreateClaimDto, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        // Use the logged-in user's ID as the client
        createClaimDto.clientId = req.user.userId;
    }
    return this.claimsService.create(createClaimDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  async findAll(@Query() query: any, @Request() req) {
    if (req.user.role === UserRole.CLIENT) {
        // Force filter by User ID (Client)
        query.clientId = req.user.userId;
        query.maskInternalAreas = true;
    }

    return this.claimsService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    const options: any = {};
    
    // Default to Client view if not authenticated or if role is Client
    if (!req.user || req.user.role === UserRole.CLIENT) {
        options.maskInternalAreas = true;
    }
    return this.claimsService.findOne(id, options);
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
