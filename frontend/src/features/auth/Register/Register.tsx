import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, message, Card, Steps } from 'antd';
import {
  UserOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { useAppDispatch } from '@/store/hooks';
import { register } from '../authSlice';
import type { RegisterRequest } from '@/types/api.types';
import styles from './Register.module.scss';

const { Step } = Steps;

const Register: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const onFinish = async (values: RegisterRequest) => {
    setLoading(true);
    try {
      await dispatch(register(values)).unwrap();
      setCurrentStep(2);
      message.success('Đăng ký thành công!');
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error: any) {
      message.error(error || 'Đăng ký thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = async () => {
    try {
      if (currentStep === 0) {
        await form.validateFields(['username', 'email']);
      } else if (currentStep === 1) {
        await form.validateFields(['password', 'confirmPassword', 'fullName', 'phone']);
      }
      setCurrentStep(currentStep + 1);
    } catch (error) {
      // Validation failed
    }
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  };

  return (
    <div className={styles.registerPage}>
      <div className={styles.registerContainer}>
        <Card className={styles.registerCard}>
          <div className={styles.registerHeader}>
            <div className={styles.logo}>
              <div className={styles.logoIcon}>💧</div>
              <h1>Water Quality</h1>
            </div>
            <h2>Đăng ký tài khoản</h2>
            <p>Tạo tài khoản để sử dụng hệ thống</p>
          </div>

          <Steps current={currentStep} className={styles.registerSteps}>
            <Step title="Tài khoản" icon={<UserOutlined />} />
            <Step title="Thông tin" icon={<MailOutlined />} />
            <Step title="Hoàn tất" icon={<CheckCircleOutlined />} />
          </Steps>

          <Form
            form={form}
            name="register"
            onFinish={onFinish}
            autoComplete="off"
            size="large"
            layout="vertical"
            className={styles.registerForm}
          >
            {/* Step 1: Account Info */}
            <div style={{ display: currentStep === 0 ? 'block' : 'none' }} className={`${styles.stepContent} ${styles.animateSlideIn}`}>
              <Form.Item
                name="username"
                label="Tên đăng nhập"
                rules={[
                  { required: true, message: 'Vui lòng nhập tên đăng nhập!' },
                  { min: 4, message: 'Tên đăng nhập phải có ít nhất 4 ký tự!' },
                  {
                    pattern: /^[a-zA-Z0-9_]+$/,
                    message: 'Tên đăng nhập chỉ chứa chữ, số và dấu gạch dưới!',
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="Nhập tên đăng nhập"
                />
              </Form.Item>

              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Vui lòng nhập email!' },
                  { type: 'email', message: 'Email không hợp lệ!' },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="Nhập địa chỉ email"
                />
              </Form.Item>

              <Form.Item>
                <Button type="primary" onClick={nextStep} block>
                  Tiếp theo
                </Button>
              </Form.Item>
            </div>

            {/* Step 2: Personal Info */}
            <div style={{ display: currentStep === 1 ? 'block' : 'none' }} className={`${styles.stepContent} ${styles.animateSlideIn}`}>
              <Form.Item
                name="fullName"
                label="Họ và tên"
                rules={[
                  { required: true, message: 'Vui lòng nhập họ và tên!' },
                ]}
              >
                <Input placeholder="Nhập họ và tên" />
              </Form.Item>

              <Form.Item
                name="phone"
                label="Số điện thoại"
                rules={[
                  {
                    pattern: /^(0|\+84)(3|5|7|8|9)\d{8}$/,
                    message: 'Số điện thoại không hợp lệ!',
                  },
                ]}
              >
                <Input
                  prefix={<PhoneOutlined />}
                  placeholder="Nhập số điện thoại (không bắt buộc)"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="Mật khẩu"
                rules={[
                  { required: true, message: 'Vui lòng nhập mật khẩu!' },
                  { min: 8, message: 'Mật khẩu phải có ít nhất 8 ký tự!' },
                  {
                    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
                    message:
                      'Mật khẩu phải có chữ hoa, chữ thường, số và ký tự đặc biệt!',
                  },
                ]}
                hasFeedback
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Nhập mật khẩu"
                />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label="Xác nhận mật khẩu"
                dependencies={['password']}
                rules={[
                  { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(
                        new Error('Mật khẩu xác nhận không khớp!')
                      );
                    },
                  }),
                ]}
                hasFeedback
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Nhập lại mật khẩu"
                />
              </Form.Item>

              <Form.Item>
                <div className={styles.stepButtons}>
                  <Button onClick={prevStep}>Quay lại</Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                  >
                    Đăng ký
                  </Button>
                </div>
              </Form.Item>
            </div>

            {/* Step 3: Success */}
            {currentStep === 2 && (
              <div className={`${styles.stepContent} ${styles.successStep} ${styles.animateSlideIn}`}>
                <div className={styles.successIcon}>
                  <CheckCircleOutlined />
                </div>
                <h3>Đăng ký thành công!</h3>
                <p>Tài khoản của bạn đã được tạo thành công.</p>
                <p>Đang chuyển hướng đến trang đăng nhập...</p>
              </div>
            )}
          </Form>

          {currentStep < 2 && (
            <div className={styles.registerFooter}>
              Đã có tài khoản?{' '}
              <Link to="/login">Đăng nhập ngay</Link>
            </div>
          )}

          <div className={styles.registerInfo}>
            <p>© 2026 Water Quality Management System</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Register;