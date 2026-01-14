// Validation schemas
import { z } from 'zod'

// Register validation
export const registerSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
  name: z.string().min(1, 'Tên không được để trống'),
})

// Login validation
export const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(1, 'Mật khẩu không được để trống'),
})

// Campaign validation
export const campaignSchema = z.object({
  name: z.string().min(1, 'Tên campaign không được để trống'),
  landingTitle: z.string().min(1, 'Tiêu đề landing page không được để trống'),
  rewardText: z.string().min(1, 'Nội dung phần thưởng không được để trống'),
})

// Lead validation
export const leadSchema = z.object({
  campaignSlug: z.string().min(1, 'Campaign slug không được để trống'),
  phone: z.string().min(1, 'Số điện thoại không được để trống'),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
})
