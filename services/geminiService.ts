
import { GoogleGenAI } from "@google/genai";
import { Asset, RequestTicket, MaintenanceRecord, InventorySession } from "../types";

// Initialize the client safely
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found. AI features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateAssetReport = async (
  assets: Asset[], 
  requests: RequestTicket[], 
  maintenanceRecords: MaintenanceRecord[] = [],
  inventorySessions: InventorySession[] = [],
  language: 'vi' | 'en' = 'vi'
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return language === 'vi' ? "Tính năng AI không khả dụng." : "AI features unavailable.";

  // Prepare a lightweight summary of data to send to LLM to avoid token limits
  const assetSummary = assets.map(a => ({
    name: a.name,
    type: a.type,
    price: a.price,
    currentVal: a.currentValue,
    status: a.status,
    depreciationMonths: a.depreciationPeriodMonths
  }));

  const requestSummary = requests.map(r => ({
    type: r.type,
    status: r.status,
    cost: r.costEstimate
  }));

  const maintenanceSummary = maintenanceRecords.map(m => ({
      type: m.type,
      cost: m.cost,
      status: m.status,
      cause: m.cause
  }));

  const auditSummary = inventorySessions.map(s => ({
      name: s.name,
      status: s.status,
      total: s.stats.total,
      mismatch: s.stats.mismatch,
      accuracy: s.stats.total > 0 ? ((s.stats.total - s.stats.mismatch) / s.stats.total * 100).toFixed(1) + '%' : '0%'
  }));

  const promptVi = `
    Dựa trên dữ liệu tài sản doanh nghiệp dưới đây, hãy đóng vai trò là một Chuyên gia Quản trị Tài sản (Asset Manager) và tạo một báo cáo phân tích chiến lược (khoảng 400-500 từ) bằng tiếng Việt.
    
    Dữ liệu tóm tắt:
    - Tài sản: ${JSON.stringify(assetSummary.slice(0, 50))} (Mẫu 50 tài sản đầu)
    - Yêu cầu mua sắm/xử lý: ${JSON.stringify(requestSummary)}
    - Lịch sử bảo trì: ${JSON.stringify(maintenanceSummary)}
    - Kết quả kiểm kê: ${JSON.stringify(auditSummary)}

    Nội dung báo cáo cần bao gồm các phần sau (sử dụng định dạng Markdown, dùng các icon/emoji phù hợp):
    1. 📊 **Tổng quan sức khỏe tài sản**: Đánh giá tình trạng chung, tỷ lệ khấu hao hiện tại.
    2. 💰 **Phân tích Hiệu quả & Chi phí**: Nhận xét về chi phí bảo trì so với giá trị tài sản.
    3. 🔍 **Đánh giá Kiểm kê & Tuân thủ**: Nhận xét về độ chính xác của dữ liệu tài sản thực tế so với hệ thống. Có vấn đề thất thoát hay sai lệch vị trí nghiêm trọng không?
    4. ⚠️ **Cảnh báo rủi ro**: Dự báo các thiết bị có nguy cơ hỏng hóc hoặc cần thay thế.
    5. 💡 **Đề xuất chiến lược**: Các hành động cụ thể (VD: Tối ưu quy trình kiểm kê, thanh lý tài sản kém hiệu quả, v.v.).
  `;

  const promptEn = `
    Based on the enterprise asset data below, act as an Asset Manager Expert and create a strategic analysis report (about 400-500 words) in English.
    
    Data Summary:
    - Assets: ${JSON.stringify(assetSummary.slice(0, 50))} (Sample first 50)
    - Requests: ${JSON.stringify(requestSummary)}
    - Maintenance History: ${JSON.stringify(maintenanceSummary)}
    - Audit Results: ${JSON.stringify(auditSummary)}

    The report should include the following sections (use Markdown format, use appropriate icons/emojis):
    1. 📊 **Asset Health Overview**: Evaluate general condition, current depreciation rate.
    2. 💰 **Efficiency & Cost Analysis**: Comment on maintenance costs vs asset value.
    3. 🔍 **Audit & Compliance Assessment**: Comment on data accuracy. Any significant loss or location mismatch?
    4. ⚠️ **Risk Warning**: Predict devices at risk of failure or needing replacement.
    5. 💡 **Strategic Recommendations**: Specific actions (e.g., Optimize audit process, liquidate inefficient assets, etc.).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: language === 'vi' ? promptVi : promptEn,
    });
    return response.text || (language === 'vi' ? "Không thể tạo báo cáo." : "Could not generate report.");
  } catch (error) {
    console.error("Gemini Error:", error);
    return language === 'vi' ? "Đã xảy ra lỗi khi tạo báo cáo thông minh." : "An error occurred while generating the smart report.";
  }
};

export const analyzeMaintenanceImage = async (base64Image: string): Promise<string> => {
    const ai = getAiClient();
    if (!ai) return "AI unavailable.";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: {
                parts: [
                    { inlineData: { mimeType: 'image/jpeg', data: base64Image.split(',')[1] } },
                    { text: "Hãy phân tích hình ảnh thiết bị này. Xác định xem có hư hỏng vật lý nào có thể nhìn thấy không và đề xuất mức độ ưu tiên bảo trì (Thấp/Trung bình/Cao). Trả lời ngắn gọn bằng tiếng Việt." }
                ]
            }
        });
        return response.text || "Không nhận diện được hư hỏng.";
    } catch (e) {
        console.error(e);
        return "Lỗi phân tích hình ảnh.";
    }
}
