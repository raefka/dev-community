import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ChannelsService } from './channels.service';
import { CreateChannelDto } from './dtos/create-channel.dto';
import { UpdateChannelDto } from './dtos/update-channel.dto';

@Controller('channels')
export class ChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}

  @Post()
  create(@Body() dto: CreateChannelDto) {
    return this.channelsService.create(dto);
  }

  @Get()
  findAll() {
    return this.channelsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.channelsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateChannelDto) {
    return this.channelsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.channelsService.remove(id);
  }

  @Post(':channelId/join')
  joinChannel(
    @Param('channelId', ParseIntPipe) channelId: number,
    @Body('userId', ParseIntPipe) userId: number,
  ) {
    return this.channelsService.joinChannel(channelId, userId);
  }

  @Post(':channelId/leave')
  leaveChannel(
    @Param('channelId', ParseIntPipe) channelId: number,
    @Body('userId', ParseIntPipe) userId: number,
  ) {
    return this.channelsService.leaveChannel(channelId, userId);
  }

  @Get(':channelId/messages')
  getMessages(@Param('channelId', ParseIntPipe) channelId: number) {
    return this.channelsService.getMessages(channelId);
  }
}
