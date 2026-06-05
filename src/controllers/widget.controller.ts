import { Request, Response, NextFunction } from 'express';
import { widgetService } from '../services/widget.service';

export class WidgetController {
  async getData(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await widgetService.getWidgetData(req.user!.coupleId!);
      res.json(data);
    } catch (error) {
      next(error);
    }
  }
}

export const widgetController = new WidgetController();
