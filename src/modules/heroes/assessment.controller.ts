import { Controller, Post, Body } from '@nestjs/common';

@Controller('assessment')
export class AssessmentController {
  @Post('submit')
  submitAssessment(@Body() body: any) {
    // Just a placeholder/dummy endpoint as planned to support the fire-and-forget assessment submit
    console.log('[AssessmentController] Received assessment submission:', body);
    return {
      success: true,
      message: 'Assessment submitted successfully',
    };
  }
}
