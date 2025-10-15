import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { SearchService } from './search.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('search')
export class SearchController {
  constructor(private searchService: SearchService) {}

  @Get('test')
  test() {
    return { message: 'Search service is working!' };
  }

  @Get()
  async search(
    @Query('q') query: string,
    @Query('type') type: string = 'all',
    @Request() req?: any,
  ) {
    const userId = req?.user?.userId;

    if (type === 'files') {
      return this.searchService.searchFiles(query, userId);
    } else if (type === 'people') {
      return this.searchService.searchPeople(query);
    } else {
      const results = await this.searchService.searchAll(query, userId);
      if (userId) {
        await this.searchService.saveSearchHistory(query, userId);
      }
      return results;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Get('history')
  async getSearchHistory(@Request() req) {
    const history = await this.searchService.getSearchHistory(req.user.userId);
    return history;
  }
}
