import { RequestHandler } from 'express';
import * as dashboardService from '../services/dashboard.service.js';
import * as analytics from '../services/analytics.service.js';
import { analyticsSchema, dateRangeSchema } from '../validators/dashboard.validator.js';

export const getInventoryValue: RequestHandler = async (req, res) => {
    const totalValue = await dashboardService.getInventoryValue();
    res.status(200).json({ error: null, data: { totalValue } });
}

export const getMovesSummary: RequestHandler = async (req, res) => {
    const query = dateRangeSchema.parse(req.query);
    const data = await dashboardService.getMovesSummary(query);
    res.status(200).json({ error: null, data });
}

export const getMovesGraph: RequestHandler = async (req, res) => {
    const query = dateRangeSchema.parse(req.query);
    const data = await dashboardService.getMovesGraph(query);
    res.status(200).json({ error: null, data });
}

export const getLowStockProducts: RequestHandler = async (req, res) => {
    const data = await dashboardService.getLowStockProducts();
    res.status(200).json({ error: null, data });
}

export const getStagnantProducts: RequestHandler = async (req, res) => {
    const query = dateRangeSchema.parse(req.query);
    const data = await dashboardService.getStagnantProducts(query);
    res.status(200).json({ error: null, data });
}
export const getAnalytics: RequestHandler = async (req, res) => {
    const q = analyticsSchema.parse(req.query);
    const data = await analytics.getAnalytics(q.startDate, q.endDate, q.compareStart, q.compareEnd);
    res.status(200).json({ error: null, data });
}
