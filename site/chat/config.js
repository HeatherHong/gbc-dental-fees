/* ===== 客服设置：平时只需要改这个文件 =====
   改完提交到 GitHub，几分钟后自动生效。引号里留空 = 页面不显示 / 自动转人工。
   价格和汇率不在这里，改 site/index.html 后咨询页会自动同步。 */
window.GBC_CONFIG = {
  wechatId: "wxid_i8uuek6mxhth22",
  wechatQr: "../yuyue/wechat-qr.png",
  phone: "1522-2875",
  whatsapp: "821048793666",   // 带国家号、只写数字
  whatsappQr: "whatsapp-qr.png",
  lineUrl: "https://line.me/ti/p/A5YTVSDEJz",
  lineQr: "line-qr.png",
  email: "",

  // 营业时间：0=周日 … 6=周六。lastBook = 最晚可预约时间
  hours: {
    0: {open: "09:00", close: "13:00", lastBook: "12:00"},
    1: {open: "09:00", close: "20:00", lastBook: "19:00"},
    2: {open: "09:00", close: "20:00", lastBook: "19:00"},
    3: {open: "09:00", close: "20:00", lastBook: "19:00"},
    4: {open: "09:00", close: "20:00", lastBook: "19:00"},
    5: {open: "09:00", close: "20:00", lastBook: "19:00"},
    6: {open: "09:00", close: "15:00", lastBook: "14:00"}
  },
  closedDates: [],         // 休诊日，例：["2027-02-07", "2027-02-08"]

  // 下面几题还没有确认过的标准答案。留空时页面会说「请客服确认」，不会乱答。
  // 填了就会直接回答。没填的语言会显示英文。
  facts: {
    pay:      {zh: "", en: "", ja: "", ru: "", vi: "", mn: ""},   // 付款方式（信用卡、支付宝、微信、现金、分期）
    discount: {zh: "", en: "", ja: "", ru: "", vi: "", mn: ""},   // 优惠活动
    refund:   {zh: "", en: "", ja: "", ru: "", vi: "", mn: ""},   // 退税
    megagen:  {zh: "", en: "", ja: "", ru: "", vi: "", mn: ""}    // 美格真种植体价格
  }
};
