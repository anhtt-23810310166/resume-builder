import type { ResumeData } from '@/types/resume';

export const sections = {
  experience: 'Kinh nghiệm làm việc',
  education: 'Học vấn',
  skills: 'Kỹ năng',
  projects: 'Dự án',
  languages: 'Ngoại ngữ',
};
export type Section = keyof typeof sections;
export const templates = {
  modern: 'Hiện đại',
  professional: 'Chuyên nghiệp',
  classic: 'Cổ điển',
  minimal: 'Tối giản',
};
export const colors = ['#275CE7', '#0C837C', '#7746C7', '#C04D31', '#24324A'];
export const fonts = { inter: 'Inter', serif: 'Georgia', sans: 'Arial' };
export interface Draft extends ResumeData {
  template: keyof typeof templates;
  title: string;
  color: string;
  font: keyof typeof fonts;
  size: number;
  locale: 'vi' | 'en';
  photo: string;
}
export const initialData: Draft = {
  title: 'CV mới',
  template: 'modern',
  color: colors[0],
  font: 'inter',
  size: 15,
  locale: 'vi',
  photo: '',
  fullName: '',
  jobTitle: '',
  email: '',
  phone: '',
  address: '',
  linkedin: '',
  website: '',
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  languages: [],
};
export const sampleData: Draft = {
  ...initialData,
  title: 'CV Product Designer',
  fullName: 'Nguyễn Minh Anh',
  jobTitle: 'Product Designer',
  photo: '/portrait.webp',
  email: 'minhanh.design@gmail.com',
  phone: '0901 234 567',
  address: 'Hà Nội, Việt Nam',
  linkedin: 'linkedin.com/in/minhanh',
  website: 'minhanh.design',
  summary:
    'Product Designer với hơn 4 năm kinh nghiệm thiết kế sản phẩm số trong lĩnh vực thương mại điện tử và công nghệ tài chính. Tôi kết hợp nghiên cứu người dùng với phân tích dữ liệu để tạo ra trải nghiệm đơn giản, hiệu quả và dễ sử dụng.',
  experience: [
    {
      company: 'Finhay',
      position: 'Senior Product Designer',
      startDate: '06/2023',
      endDate: 'Hiện tại',
      description:
        'Tăng 28% tỷ lệ hoàn tất đăng ký bằng cách rút gọn quy trình xác thực từ 7 bước xuống còn 4 bước.\nXây dựng hệ thống thiết kế với hơn 120 thành phần, giúp giảm 35% thời gian bàn giao cho đội phát triển.',
    },
    {
      company: 'Tiki',
      position: 'UI/UX Designer',
      startDate: '03/2021',
      endDate: '05/2023',
      description:
        'Thiết kế lại trải nghiệm thanh toán trên ứng dụng di động, giúp tăng 15% tỷ lệ chuyển đổi.\nPhỏng vấn 30 khách hàng để xác định và xử lý các trở ngại trong quá trình tìm kiếm sản phẩm.',
    },
  ],
  education: [
    {
      school: 'Đại học FPT',
      degree: 'Cử nhân',
      field: 'Thiết kế đồ họa',
      startDate: '2017',
      endDate: '2021',
    },
  ],
  skills: ['Figma', 'Prototyping', 'User Research', 'Design Systems', 'Usability Testing'].map(
    (name) => ({ name }),
  ),
  projects: [
    {
      name: 'MoneyFlow',
      techStack: 'Figma, FigJam',
      link: '',
      description:
        'Thiết kế ứng dụng quản lý chi tiêu cá nhân và thử nghiệm nguyên mẫu với 20 người dùng.',
    },
  ],
  languages: [{ name: 'Tiếng Anh', level: 'IELTS 7.0' }],
};
