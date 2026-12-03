import type { MediaCategory, MediaItem } from '../types/journey';

export const MEDIA_CATEGORY_LABELS: Record<MediaCategory, string> = {
  'boi-canh': '01. Cửa xả & đô thị ven vịnh',
  'chuan-bi': '02. Lưu vực sông & hồ chứa',
  'hanh-dong': '03. Giải pháp phao HDPE & bảo vệ',
  'thanh-qua': '04. Rừng ngập mặn & vịnh biển',
};

export const MEDIA_CATEGORY_SHORT: Record<MediaCategory, string> = {
  'boi-canh': 'Ven vịnh',
  'chuan-bi': 'Hồ & sông',
  'hanh-dong': 'Phao HDPE',
  'thanh-qua': 'Ngập mặn',
};

export const SAMPLE_MEDIA_DISCLAIMER =
  'Bộ ảnh minh họa bám sát địa bàn Thành phố Quảng Ninh phục vụ bài trình bày; quản trị viên có thể cập nhật ảnh/video thực tế tại trang /admin.';

export const DEFAULT_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'sample-01',
    title: 'Cửa xả ven đường bao biển đô thị dốc Hạ Long – Cẩm Phả',
    type: 'image',
    url: '/src/assets/images/qn_ha_long_water_pressure_1796219891484.jpg',
    caption:
      'Tại các phường bám sườn đồi như Hòn Gai, Bãi Cháy hay Cẩm Phả, mưa lớn dễ cuốn rác nhựa, dầu mỡ và bùn mịn qua miệng cống ra sát mép vịnh.',
    category: 'boi-canh',
    capturedAt: 'Tư liệu chuyên đề 01',
    location: 'Hạ Long – Cẩm Phả, TP. Quảng Ninh',
    order: 0,
    isPublished: true,
    isCover: true,
    isSample: true,
    storageSource: 'sample',
  },
  {
    id: 'sample-02',
    title: 'Hồ Yên Lập và hệ thống rừng phòng hộ đầu nguồn TP. Quảng Ninh',
    type: 'image',
    url: '/src/assets/images/qn_yen_lap_reservoir_1796219892011.jpg',
    caption:
      'Hồ Yên Lập dung tích 127,5 triệu m³ cùng 180–190 hồ chứa giữ nước mùa mưa (70–80% lượng nước) để cấp sinh hoạt và tưới tiêu mùa khô.',
    category: 'chuan-bi',
    capturedAt: 'Tư liệu chuyên đề 02',
    location: 'Hồ Yên Lập – Quảng Yên, TP. Quảng Ninh',
    order: 1,
    isPublished: true,
    isCover: false,
    isSample: true,
    storageSource: 'sample',
  },
  {
    id: 'sample-03',
    title: 'Chuyển đổi sang phao nhựa HDPE sạch tại vùng nuôi biển',
    type: 'image',
    url: '/src/assets/images/qn_hdpe_conservation_1796219892717.jpg',
    caption:
      'Thay thế phao xốp EPS dễ vỡ bằng phao nhựa HDPE bền chắc tại Vân Đồn – Cẩm Phả – Hạ Long giúp chặn vi nhựa đi vào chuỗi thức ăn hải sản.',
    category: 'hanh-dong',
    capturedAt: 'Tư liệu chuyên đề 03',
    location: 'Vân Đồn – Vịnh Bái Tử Long, TP. Quảng Ninh',
    order: 2,
    isPublished: true,
    isCover: false,
    isSample: true,
    storageSource: 'sample',
  },
  {
    id: 'sample-04',
    title: 'Rừng ngập mặn Đồng Rui và vành đai đảo đá vịnh TP. Quảng Ninh',
    type: 'image',
    url: '/src/assets/images/qn_bai_tu_long_forest_1796219889944.jpg',
    caption:
      'Đai rừng ngập mặn ~3.000 ha tại Đồng Rui (Tiên Yên) lọc bùn mịn, hấp thụ đạm – lân dư thừa và bảo vệ hệ sinh thái vịnh Hạ Long – Bái Tử Long.',
    category: 'thanh-qua',
    capturedAt: 'Tư liệu chuyên đề 04',
    location: 'Đồng Rui – Vịnh Hạ Long, TP. Quảng Ninh',
    order: 3,
    isPublished: true,
    isCover: false,
    isSample: true,
    storageSource: 'sample',
  },
];
