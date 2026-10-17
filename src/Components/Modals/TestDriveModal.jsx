import { useState, useEffect } from 'react';
import './Modals.css';
import { CAR_MODELS, SHOWROOMS } from '../../data/evData';
import testDriveHero from '../../assets/test_drive_hero.jpg';
import { 
  X, 
  CalendarCheck, 
  MapPin, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  ShieldCheck, 
  CheckCircle2, 
  QrCode, 
  Sparkles,
  Zap,
  ArrowRight,
  ChevronRight,
  Gauge,
  BatteryCharging,
  Shield,
  Star
} from 'lucide-react';

const TestDriveModal = ({ isOpen, onClose, defaultModelId = 'apex-gt' }) => {
  const [modelId, setModelId] = useState(defaultModelId);
  const [showroomId, setShowroomId] = useState(SHOWROOMS[0].id);
  const [date, setDate] = useState('2026-10-06');
  const [time, setTime] = useState('09:30');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [licenseConfirmed, setLicenseConfirmed] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');
  const [activeStep, setActiveStep] = useState(1);

  // Sync defaultModelId when changed externally
  useEffect(() => {
    if (isOpen) {
      setModelId(defaultModelId);
      setActiveStep(1);
      setIsSubmitted(false);
    }
  }, [isOpen, defaultModelId]);

  if (!isOpen) return null;

  const selectedCar = CAR_MODELS.find(c => c.id === modelId) || CAR_MODELS[0];
  const selectedShowroom = SHOWROOMS.find(s => s.id === showroomId) || SHOWROOMS[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!licenseConfirmed) {
      alert('Vui lòng xác nhận bạn đã có bằng lái xe ô tô hợp lệ.');
      return;
    }
    const randomTicket = 'EV-TD-' + Math.floor(100000 + Math.random() * 900000);
    setTicketId(randomTicket);
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setActiveStep(1);
    onClose();
  };

  const goNextStep = () => setActiveStep(prev => Math.min(prev + 1, 3));
  const goPrevStep = () => setActiveStep(prev => Math.max(prev - 1, 1));

  // Step indicator
  const steps = [
    { num: 1, label: 'Chọn xe' },
    { num: 2, label: 'Địa điểm & Thời gian' },
    { num: 3, label: 'Thông tin cá nhân' },
  ];

  return (
    <div className="td-fullpage" onClick={onClose}>
      <div className="td-fullpage-inner" onClick={(e) => e.stopPropagation()}>
        
        {/* Close button */}
        <button className="td-close-btn" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>

        {!isSubmitted ? (
          <div className="td-split-layout">
            {/* ═══ LEFT PANEL — Hero visual ═══ */}
            <div className="td-left-panel">
              <div className="td-hero-img-wrap">
                <img src={selectedCar.image} alt={selectedCar.name} className="td-hero-car-img" />
                <div className="td-hero-overlay" />
              </div>

              {/* Floating car showcase card */}
              <div className="td-showcase-content">
                <div className="td-showcase-badge">
                  <Zap size={13} />
                  <span>Trải Nghiệm Lái Thử Miễn Phí</span>
                </div>

                <h1 className="td-showcase-title">
                  Cảm Nhận Sức Mạnh<br />
                  <span className="td-title-highlight">Thuần Điện</span>
                </h1>

                <p className="td-showcase-desc">
                  Trải nghiệm tăng tốc tức thì, không gian yên tĩnh tuyệt đối và công nghệ 
                  tự hành hàng đầu cùng chuyên gia EV-olution.
                </p>

                {/* Selected car showcase mini-card */}
                <div className="td-car-showcase-card">
                  <div className="td-car-showcase-header">
                    <div>
                      <h3 className="td-car-showcase-name">{selectedCar.name}</h3>
                      <p className="td-car-showcase-tag">{selectedCar.category} • {selectedCar.power}</p>
                    </div>
                    <div className="td-car-showcase-price">
                      {(selectedCar.basePrice / 1e9).toFixed(2)} tỷ
                    </div>
                  </div>
                  <div className="td-car-spec-row">
                    <div className="td-spec-chip">
                      <Gauge size={14} />
                      <span>{selectedCar.range} km</span>
                    </div>
                    <div className="td-spec-chip">
                      <Zap size={14} />
                      <span>{selectedCar.accel}</span>
                    </div>
                    <div className="td-spec-chip">
                      <BatteryCharging size={14} />
                      <span>{selectedCar.fastCharge?.split(' ')[0]} phút</span>
                    </div>
                  </div>
                </div>

                {/* Trust indicators */}
                <div className="td-trust-row">
                  <div className="td-trust-item">
                    <Shield size={16} className="td-trust-icon" />
                    <span>Euro NCAP 5★</span>
                  </div>
                  <div className="td-trust-item">
                    <Star size={16} className="td-trust-icon" />
                    <span>12.000+ Lượt lái thử</span>
                  </div>
                  <div className="td-trust-item">
                    <ShieldCheck size={16} className="td-trust-icon" />
                    <span>Bảo hiểm trọn gói</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ═══ RIGHT PANEL — Form ═══ */}
            <div className="td-right-panel">
              <div className="td-form-header">
                <h2 className="td-form-title">Đăng Ký Lái Thử</h2>
                <p className="td-form-subtitle">Hoàn tất đăng ký chỉ trong 2 phút</p>
              </div>

              {/* Step indicator */}
              <div className="td-steps-bar">
                {steps.map((step) => (
                  <div 
                    key={step.num} 
                    className={`td-step ${activeStep >= step.num ? 'active' : ''} ${activeStep === step.num ? 'current' : ''}`}
                    onClick={() => setActiveStep(step.num)}
                  >
                    <div className="td-step-circle">{step.num}</div>
                    <span className="td-step-label">{step.label}</span>
                  </div>
                ))}
                <div className="td-step-line">
                  <div 
                    className="td-step-line-fill" 
                    style={{ width: `${((activeStep - 1) / 2) * 100}%` }}
                  />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="td-form-body">
                {/* ── Step 1: Select Car ─────── */}
                {activeStep === 1 && (
                  <div className="td-step-content td-fade-in">
                    <label className="td-section-label">Chọn mẫu xe muốn lái thử</label>
                    <div className="td-car-grid">
                      {CAR_MODELS.map(car => (
                        <div 
                          key={car.id} 
                          className={`td-car-card ${modelId === car.id ? 'selected' : ''}`}
                          onClick={() => setModelId(car.id)}
                        >
                          <div className="td-car-card-img-wrap">
                            <img src={car.image} alt={car.name} className="td-car-card-img" />
                            {modelId === car.id && (
                              <div className="td-car-check">
                                <CheckCircle2 size={20} />
                              </div>
                            )}
                          </div>
                          <div className="td-car-card-info">
                            <span className="td-car-card-name">{car.name}</span>
                            <span className="td-car-card-meta">{car.category} • {car.power}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button 
                      type="button" 
                      className="td-next-btn"
                      onClick={goNextStep}
                    >
                      <span>Tiếp tục</span>
                      <ArrowRight size={18} />
                    </button>
                  </div>
                )}

                {/* ── Step 2: Location & Time ── */}
                {activeStep === 2 && (
                  <div className="td-step-content td-fade-in">
                    <label className="td-section-label">Showroom tiếp nhận</label>
                    <div className="td-showroom-list">
                      {SHOWROOMS.map(sr => (
                        <div 
                          key={sr.id}
                          className={`td-showroom-card ${showroomId === sr.id ? 'selected' : ''}`}
                          onClick={() => setShowroomId(sr.id)}
                        >
                          <div className="td-showroom-icon">
                            <MapPin size={18} />
                          </div>
                          <div className="td-showroom-info">
                            <span className="td-showroom-name">{sr.name}</span>
                            <span className="td-showroom-addr">{sr.city}</span>
                          </div>
                          {showroomId === sr.id && (
                            <CheckCircle2 size={18} className="td-showroom-check" />
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="td-datetime-row">
                      <div className="td-field">
                        <label className="td-field-label">
                          <CalendarCheck size={15} />
                          <span>Ngày hẹn</span>
                        </label>
                        <input 
                          type="date" 
                          required 
                          value={date} 
                          onChange={(e) => setDate(e.target.value)}
                          className="td-input" 
                        />
                      </div>
                      <div className="td-field">
                        <label className="td-field-label">
                          <Clock size={15} />
                          <span>Giờ hẹn</span>
                        </label>
                        <select 
                          value={time} 
                          onChange={(e) => setTime(e.target.value)}
                          className="td-input"
                        >
                          <option value="09:00">09:00 Sáng</option>
                          <option value="09:30">09:30 Sáng</option>
                          <option value="10:30">10:30 Sáng</option>
                          <option value="14:00">14:00 Chiều</option>
                          <option value="15:30">15:30 Chiều</option>
                          <option value="16:00">16:00 Chiều</option>
                        </select>
                      </div>
                    </div>

                    <div className="td-nav-row">
                      <button type="button" className="td-back-btn" onClick={goPrevStep}>
                        Quay lại
                      </button>
                      <button type="button" className="td-next-btn" onClick={goNextStep}>
                        <span>Tiếp tục</span>
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                )}

                {/* ── Step 3: Personal Info ──── */}
                {activeStep === 3 && (
                  <div className="td-step-content td-fade-in">
                    <label className="td-section-label">Thông tin người lái thử</label>
                    
                    <div className="td-field">
                      <label className="td-field-label">
                        <User size={15} />
                        <span>Họ và tên</span>
                      </label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Nhập họ và tên của bạn"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="td-input"
                      />
                    </div>

                    <div className="td-datetime-row">
                      <div className="td-field">
                        <label className="td-field-label">
                          <Phone size={15} />
                          <span>Số điện thoại</span>
                        </label>
                        <input 
                          type="tel" 
                          required 
                          placeholder="09xx xxx xxx"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="td-input"
                        />
                      </div>
                      <div className="td-field">
                        <label className="td-field-label">
                          <Mail size={15} />
                          <span>Email</span>
                        </label>
                        <input 
                          type="email" 
                          required 
                          placeholder="email@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="td-input"
                        />
                      </div>
                    </div>

                    <label className="td-checkbox-row">
                      <input 
                        type="checkbox" 
                        checked={licenseConfirmed} 
                        onChange={(e) => setLicenseConfirmed(e.target.checked)}
                      />
                      <span>Tôi xác nhận đã có Giấy phép lái xe ô tô (B1/B2) còn hiệu lực và sẽ mang theo khi đến lái thử.</span>
                    </label>

                    <div className="td-nav-row">
                      <button type="button" className="td-back-btn" onClick={goPrevStep}>
                        Quay lại
                      </button>
                      <button type="submit" className="td-submit-btn">
                        <CalendarCheck size={18} />
                        <span>Xác Nhận Đặt Lịch Lái Thử</span>
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        ) : (
          /* ═══════════ SUCCESS TICKET ═══════════ */
          <div className="td-success-page">
            <div className="td-success-left">
              <img src={selectedCar.image} alt={selectedCar.name} className="td-success-car-img" />
              <div className="td-success-car-overlay" />
              <div className="td-success-car-info">
                <h3>{selectedCar.name}</h3>
                <p>{selectedCar.tagline}</p>
              </div>
            </div>

            <div className="td-success-right">
              <div className="td-success-icon-wrap">
                <CheckCircle2 size={56} className="td-success-check-icon" />
              </div>
              <h2 className="td-success-title">Đăng Ký Thành Công!</h2>
              <p className="td-success-desc">
                Mã đặt hẹn của bạn đã được ghi nhận trên hệ thống EV-olution.
              </p>

              <div className="td-ticket-card">
                <div className="td-ticket-header">
                  <div className="td-ticket-code">{ticketId}</div>
                  <div className="td-ticket-qr">
                    <QrCode size={52} className="text-cyan" />
                    <span>Check-in QR</span>
                  </div>
                </div>

                <div className="td-ticket-details">
                  <div className="td-ticket-row">
                    <User size={15} />
                    <div>
                      <span className="td-ticket-lbl">Khách hàng</span>
                      <strong>{fullName || 'Quý khách'}</strong>
                    </div>
                  </div>
                  <div className="td-ticket-row">
                    <CalendarCheck size={15} />
                    <div>
                      <span className="td-ticket-lbl">Thời gian</span>
                      <strong>{date} lúc {time}</strong>
                    </div>
                  </div>
                  <div className="td-ticket-row">
                    <MapPin size={15} />
                    <div>
                      <span className="td-ticket-lbl">Địa điểm</span>
                      <strong>{selectedShowroom.name}</strong>
                      <span className="td-ticket-sub">{selectedShowroom.address}</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="td-success-note">
                Chuyên viên sẽ liên hệ qua <strong>{phone}</strong> trước giờ hẹn 30 phút.
              </p>

              <button className="td-done-btn" onClick={handleReset}>
                <Sparkles size={18} />
                <span>Hoàn tất & Đóng</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestDriveModal;
