import { z } from 'zod';

// Login validation schema
export const loginSchema = z.object({
  username: z
    .string()
    .min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự')
    .max(50, 'Tên đăng nhập không được quá 50 ký tự'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

// Register validation schema
export const registerSchema = z
  .object({
    username: z
      .string()
      .min(3, 'Tên đăng nhập phải có ít nhất 3 ký tự')
      .max(50, 'Tên đăng nhập không được quá 50 ký tự')
      .regex(/^[a-zA-Z0-9_]+$/, 'Tên đăng nhập chỉ chứa chữ cái, số và dấu gạch dưới'),
    email: z.string().email('Email không hợp lệ'),
    password: z
      .string()
      .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường và 1 số'
      ),
    confirmPassword: z.string(),
    fullName: z
      .string()
      .min(2, 'Họ tên phải có ít nhất 2 ký tự')
      .max(100, 'Họ tên không được quá 100 ký tự'),
    phone: z
      .string()
      .regex(/^(0[3|5|7|8|9])+([0-9]{8})$/, 'Số điện thoại không hợp lệ')
      .optional()
      .or(z.literal('')),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });

// Report validation schema
export const reportSchema = z.object({
  description: z
    .string()
    .min(20, 'Mô tả phải có ít nhất 20 ký tự')
    .max(2000, 'Mô tả không được quá 2000 ký tự'),
  province: z.string().min(1, 'Vui lòng chọn tỉnh/thành phố'),
  district: z.string().min(1, 'Vui lòng chọn quận/huyện'),
  ward: z.string().optional(),
  address: z.string().max(500, 'Địa chỉ không được quá 500 ký tự').optional(),
  latitude: z.number().min(-90).max(90, 'Vĩ độ không hợp lệ'),
  longitude: z.number().min(-180).max(180, 'Kinh độ không hợp lệ'),
});

// Water source validation schema
export const waterSourceSchema = z.object({
  code: z
    .string()
    .min(2, 'Mã nguồn nước phải có ít nhất 2 ký tự')
    .max(20, 'Mã nguồn nước không được quá 20 ký tự'),
  name: z
    .string()
    .min(3, 'Tên nguồn nước phải có ít nhất 3 ký tự')
    .max(200, 'Tên nguồn nước không được quá 200 ký tự'),
  type: z.enum(['river', 'lake', 'well', 'reservoir', 'groundwater'], {
    required_error: 'Vui lòng chọn loại nguồn nước',
  }),
  province: z.string().min(1, 'Vui lòng chọn tỉnh/thành phố'),
  district: z.string().min(1, 'Vui lòng chọn quận/huyện'),
  ward: z.string().optional(),
  address: z.string().max(500, 'Địa chỉ không được quá 500 ký tự').optional(),
  latitude: z.number().min(-90).max(90, 'Vĩ độ không hợp lệ'),
  longitude: z.number().min(-180).max(180, 'Kinh độ không hợp lệ'),
  description: z.string().max(1000, 'Mô tả không được quá 1000 ký tự').optional(),
});

// Water quality validation schema
export const waterQualitySchema = z.object({
  waterSourceId: z.string().min(1, 'Vui lòng chọn nguồn nước'),
  measuredAt: z.string().min(1, 'Vui lòng chọn thời gian đo'),
  ph: z.number().min(0).max(14, 'pH phải từ 0 đến 14').optional(),
  turbidity: z.number().min(0, 'Độ đục không được âm').optional(),
  cod: z.number().min(0, 'COD không được âm').optional(),
  bod: z.number().min(0, 'BOD không được âm').optional(),
  coliform: z.number().min(0, 'Coliform không được âm').optional(),
  asen: z.number().min(0, 'Asen không được âm').optional(),
  lead: z.number().min(0, 'Chì không được âm').optional(),
  dissolved_oxygen: z.number().min(0, 'DO không được âm').optional(),
  temperature: z.number().min(-50).max(100, 'Nhiệt độ không hợp lệ').optional(),
  notes: z.string().max(1000, 'Ghi chú không được quá 1000 ký tự').optional(),
});

// Change password validation schema
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
    newPassword: z
      .string()
      .min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường và 1 số'
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });

// Type exports
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ReportFormData = z.infer<typeof reportSchema>;
export type WaterSourceFormData = z.infer<typeof waterSourceSchema>;
export type WaterQualityFormData = z.infer<typeof waterQualitySchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
