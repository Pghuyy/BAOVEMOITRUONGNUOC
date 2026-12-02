import type { MediaCategory, MediaItem } from '../types/journey';

export const MEDIA_CATEGORY_LABELS: Record<MediaCategory, string> = {
  'boi-canh': '01. Cửa xả & đô thị ven vịnh',
  'chuan-bi': '02. Lưu vực sông & hồ chứa',
  'hanh-dong': '03. Xử lý rác & bảo vệ nguồn',
  'thanh-qua': '04. Rừng ngập mặn & vịnh biển',
};

export const MEDIA_CATEGORY_SHORT: Record<MediaCategory, string> = {
  'boi-canh': 'Ven vịnh',
  'chuan-bi': 'Lưu vực',
  'hanh-dong': 'Bảo vệ',
  'thanh-qua': 'Hệ sinh thái',
};

export const SAMPLE_MEDIA_DISCLAIMER =
  'Ảnh minh họa được sưu tầm từ các nguồn tư liệu trực tuyến, phục vụ mục đích học tập; không phải hình ảnh ghi nhận hoạt động thực tế của nhóm.';

/**
 * Bộ tư liệu minh họa mặc định gắn với chủ đề nguồn nước Quảng Ninh.
 * Quản trị viên đăng nhập trang /admin để tải lên ảnh/video thực tế lấy tại Quảng Ninh
 * qua Supabase Storage để hiển thị trực tiếp cho người xem.
 */
export const DEFAULT_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'sample-01',
    title: 'Cửa xả ven bờ và áp lực thoát nước đô thị dốc',
    type: 'image',
    url: '/src/assets/images/editorial_water_pollution_1795690278210.jpg',
    caption:
      'Tại các đô thị bám sườn đồi như Hòn Gai, Bãi Cháy hay Cẩm Phả, mưa lớn dễ cuốn rác nhựa, dầu mỡ nhà bếp và bùn mịn qua miệng cống ra sát mép vịnh. (Ảnh minh họa sưu tầm phục vụ học tập)',
    category: 'boi-canh',
    capturedAt: 'Tư liệu chuyên đề 01',
    location: 'Chủ đề ven vịnh Quảng Ninh',
    order: 0,
    isPublished: true,
    isCover: true,
    isSample: true,
    storageSource: 'sample',
  },
  {
    id: 'sample-02',
    title: 'Hệ thống hồ chứa và sông ngắn dốc vùng Đông Bắc',
    type: 'image',
    url: '/src/assets/images/editorial_river_watershed_1795690278584.jpg',
    caption:
      'Sông ngòi Quảng Ninh (Ba Chẽ, Tiên Yên, Đá Bạc) ngắn và dốc; hồ Yên Lập, hồ Cao Vân giữ vai trò trữ nước ngọt mùa mưa để cung cấp cho hơn một triệu dân đất liền vào mùa khô. (Ảnh minh họa sưu tầm phục vụ học tập)',
    category: 'chuan-bi',
    capturedAt: 'Tư liệu chuyên đề 02',
    location: 'Hồ Yên Lập – Ba Chẽ, Quảng Ninh',
    order: 1,
    isPublished: true,
    isCover: false,
    isSample: true,
    storageSource: 'sample',
  },
  {
    id: 'sample-03',
    title: 'Chuyển đổi vật liệu nổi và kiểm soát rác thải nhựa',
    type: 'image',
    url: '/src/assets/images/editorial_clean_water_action_1795690279588.jpg',
    caption:
      'Thay thế phao xốp EPS dễ vỡ bằng phao nhựa HDPE bền chắc tại vùng nuôi biển Vân Đồn – Cẩm Phả, kết hợp khơi thông song chắn rác trước mùa mưa giúp chặn nguồn phát sinh vi nhựa đi vào chuỗi thức ăn biển. (Ảnh minh họa sưu tầm phục vụ học tập)',
    category: 'hanh-dong',
    capturedAt: 'Tư liệu chuyên đề 03',
    location: 'Vân Đồn – Cẩm Phả, Quảng Ninh',
    order: 2,
    isPublished: true,
    isCover: false,
    isSample: true,
    storageSource: 'sample',
  },
  {
    id: 'sample-04',
    title: 'Lá chắn sinh học từ rừng ngập mặn và vùng vịnh di sản',
    type: 'image',
    url: '/src/assets/images/intro_ocean_surface_1795690278004.jpg',
    caption:
      'Đai rừng ngập mặn tại Đồng Rui (Tiên Yên), Đầm Hà, Quảng Yên lọc bùn mịn, hấp thụ dinh dưỡng dư thừa và giữ môi trường nước ổn định cho hệ sinh thái vịnh Hạ Long – Bái Tử Long. (Ảnh minh họa sưu tầm phục vụ học tập)',
    category: 'thanh-qua',
    capturedAt: 'Tư liệu chuyên đề 04',
    location: 'Đồng Rui – Vịnh Hạ Long, Quảng Ninh',
    order: 3,
    isPublished: true,
    isCover: false,
    isSample: true,
    storageSource: 'sample',
  },
];
