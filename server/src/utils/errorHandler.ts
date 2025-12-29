import { Request, Response, NextFunction } from "express";

// Error handling middleware
export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error("🔥 [ERROR HANDLER] Caught error:");
  console.error(err);

  // אם זה Axios Error
  if (err.isAxiosError) {
    return res.status(err.response?.status || 500).json({
      success: false,
      source: err.config?.url,
      message: err.response?.data?.message || err.message || "Axios error",
    });
  }

  // אם זה Error רגיל שזרקת עם throw new Error()
  if (err instanceof Error) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }

  // ברירת מחדל
  return res.status(500).json({
    success: false,
    message: "Unknown server error",
  });
}
