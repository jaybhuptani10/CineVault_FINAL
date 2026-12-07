import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import axios from "axios";
import { toast } from "react-toastify";
import ReactCrop, { centerCrop, convertToPixelCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  AtSign,
  BookmarkCheck,
  Camera,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Plus,
  User,
  X,
} from "lucide-react";
import Logo from "../Brand/Logo";
import { loginSuccess, registerSuccess } from "../../store/authSlice";
import { clearSessionExpired, safeRedirect, sessionJustExpired } from "../../services/session";
import { TMDB_API } from "../../services/tmdb";

/* ------------------------------------------------------------------ */
/* Rules (mirror the backend)                                          */
/* ------------------------------------------------------------------ */

const USERNAME_RE = /^[a-z0-9_.]{3,20}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;
const MAX_INTERESTS = 5;
const MAX_PHOTO_MB = 10;

const SUGGESTED_INTERESTS = [
  "Bollywood", "South cinema", "Hollywood", "K-Drama", "Thriller", "Romance",
  "Comedy", "Action", "Horror", "Sci-fi", "Documentary", "Anime",
];

const validateAccount = (f) => {
  const e = {};
  if (!f.fullName.trim()) e.fullName = "Enter your name";
  else if (f.fullName.trim().length > 60) e.fullName = "Keep it under 60 characters";
  if (!f.username.trim()) e.username = "Pick a username";
  else if (!USERNAME_RE.test(f.username.trim()))
    e.username = "3–20 characters: letters, numbers, dots or underscores";
  if (!f.email.trim()) e.email = "Enter your email";
  else if (!EMAIL_RE.test(f.email.trim())) e.email = "That email doesn't look right";
  if (!f.password) e.password = "Create a password";
  else if (f.password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters`;
  return e;
};

const validateLogin = (f) => {
  const e = {};
  if (!f.email.trim()) e.email = "Enter your email";
  else if (!EMAIL_RE.test(f.email.trim())) e.email = "That email doesn't look right";
  if (!f.password) e.password = "Enter your password";
  return e;
};

const passwordStrength = (pw) => {
  if (!pw) return null;
  let score = 0;
  if (pw.length >= MIN_PASSWORD) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const levels = [
    { label: "Too short", color: "bg-red-500", text: "text-red-400" },
    { label: "Weak", color: "bg-red-500", text: "text-red-400" },
    { label: "Fair", color: "bg-amber-400", text: "text-amber-300" },
    { label: "Good", color: "bg-lime-400", text: "text-lime-300" },
    { label: "Strong", color: "bg-emerald-400", text: "text-emerald-300" },
  ];
  const idx = pw.length < MIN_PASSWORD ? 0 : Math.max(1, Math.min(4, score - 1));
  return { ...levels[idx], bars: idx };
};

/* ------------------------------------------------------------------ */
/* UI primitives                                                       */
/* ------------------------------------------------------------------ */

const Field = ({ id, label, icon: Icon, error, hint, right, ...input }) => (
  <div>
    <label htmlFor={id} className="mb-2 block text-[13px] font-medium text-white/70">
      {label}
    </label>
    <div className="group relative">
      {Icon && (
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-white/30 transition-colors group-focus-within:text-white/70" />
      )}
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`h-12 w-full rounded-xl border bg-white/[0.03] text-[15px] text-white placeholder-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-all duration-200 focus:bg-white/[0.06] focus:outline-none focus:ring-4 ${
          Icon ? "pl-11" : "pl-4"
        } ${right ? "pr-12" : "pr-4"} ${
          error
            ? "border-red-400/60 focus:border-red-400/80 focus:ring-red-500/15"
            : "border-white/[0.08] hover:border-white/15 focus:border-white/25 focus:ring-rose-500/15"
        }`}
        {...input}
      />
      {right && <div className="absolute right-1.5 top-1/2 -translate-y-1/2">{right}</div>}
    </div>
    <AnimatePresence initial={false}>
      {error ? (
        <motion.p
          id={`${id}-error`}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-2 flex items-center gap-1.5 text-[13px] text-red-300"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
        </motion.p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-[13px] text-white/40">
          {hint}
        </p>
      ) : null}
    </AnimatePresence>
  </div>
);

const PasswordToggle = ({ shown, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={shown ? "Hide password" : "Show password"}
    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-white/35 transition hover:bg-white/[0.06] hover:text-white"
  >
    {shown ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
  </button>
);

const PrimaryButton = ({ loading, children, ...rest }) => (
  <button
    type="submit"
    disabled={loading}
    className="group relative flex h-12 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-rose-500 to-red-600 text-[15px] font-semibold text-white shadow-[0_1px_0_0_rgba(255,255,255,0.25)_inset,0_10px_30px_-10px_rgba(244,63,94,0.8)] transition-all duration-200 hover:shadow-[0_1px_0_0_rgba(255,255,255,0.25)_inset,0_14px_36px_-10px_rgba(244,63,94,0.95)] hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/30 disabled:cursor-not-allowed disabled:opacity-60"
    {...rest}
  >
    {/* sheen */}
    <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 transition-all duration-700 group-hover:left-full group-hover:opacity-100" />
    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
    {children}
  </button>
);

const FormError = ({ message }) => (
  <AnimatePresence initial={false}>
    {message && (
      <motion.div
        role="alert"
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={{ opacity: 0, height: 0 }}
        className="overflow-hidden"
      >
        <div className="flex items-start gap-2.5 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-[14px] text-red-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
          {message}
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

/* ------------------------------------------------------------------ */
/* Background & showcase                                               */
/* ------------------------------------------------------------------ */

const Aurora = () => (
  <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
    <div className="aurora-a absolute -left-[10%] -top-[20%] h-[60vmax] w-[60vmax] rounded-full bg-[radial-gradient(circle,rgba(244,63,94,0.28),transparent_60%)] blur-2xl" />
    <div className="aurora-b absolute -bottom-[25%] right-[-15%] h-[65vmax] w-[65vmax] rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.18),transparent_60%)] blur-2xl" />
    <div className="aurora-a absolute bottom-[10%] left-[20%] h-[35vmax] w-[35vmax] rounded-full bg-[radial-gradient(circle,rgba(168,85,247,0.10),transparent_60%)] blur-2xl" />
    <div className="auth-grid absolute inset-0" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,#050505_75%)] opacity-60" />
  </div>
);


const useClassicPosters = () => {
  const [posters, setPosters] = useState([]);
  useEffect(() => {
    const params = new URLSearchParams({
      with_original_language: "hi",
      sort_by: "vote_count.desc",
      include_adult: "false",
    });
    fetch(`${TMDB_API}/discover/movie?${params}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setPosters((d?.results || []).filter((m) => m.poster_path).slice(0, 3)))
      .catch(() => {});
  }, []);
  return posters;
};

const Chip = ({ className = "", children, delay = 0, float = 6 }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={reduce ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: [0, -float, 0], scale: 1 }}
      transition={
        reduce
          ? { duration: 0.4, delay }
          : { opacity: { duration: 0.5, delay }, scale: { duration: 0.5, delay }, y: { duration: 5, delay, repeat: Infinity, ease: "easeInOut" } }
      }
      className={`absolute z-20 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-[#121216]/80 px-3.5 py-2.5 text-[13px] font-medium text-white shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl ${className}`}
    >
      {children}
    </motion.div>
  );
};

const Showcase = () => {
  const posters = useClassicPosters();
  const [a, b, c] = posters;
  const card = (m, cls, delay) => (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`absolute aspect-[2/3] w-[42%] overflow-hidden rounded-2xl bg-white/5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/15 ${cls}`}
    >
      {m && <img src={`https://image.tmdb.org/t/p/w342${m.poster_path}`} alt="" className="h-full w-full object-cover" />}
    </motion.div>
  );

  return (
    <div aria-hidden className="relative mx-auto aspect-[5/4] w-full max-w-[460px]">
      {card(a, "left-[2%] top-[14%] -rotate-[10deg]", 0.15)}
      {card(c, "right-[2%] top-[14%] rotate-[10deg]", 0.25)}
      {card(b, "left-1/2 top-[4%] z-10 -translate-x-1/2", 0.35)}

      <Chip className="left-[-2%] top-[2%]" delay={0.6}>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/15 text-sm">🎯</span>
        <span>
          <span className="block text-[11px] font-normal text-white/50">Your verdict</span>
          Perfection
        </span>
      </Chip>
      <Chip className="bottom-[4%] left-[6%]" delay={0.8} float={5}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-[12px] font-bold">K</span>
        <span>
          Kabir rated <span className="text-white/60">{b?.title || "a classic"}</span>
        </span>
      </Chip>
      <Chip className="right-[-4%] top-[44%]" delay={1} float={7}>
        <BookmarkCheck className="h-4 w-4 text-rose-300" />
        Added to watchlist
      </Chip>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Photo picker with crop                                              */
/* ------------------------------------------------------------------ */

const PhotoPicker = ({ preview, onChange, error }) => {
  const inputRef = useRef(null);
  const imgRef = useRef(null);
  const [src, setSrc] = useState(null);
  const [crop, setCrop] = useState();
  const [pixelCrop, setPixelCrop] = useState(null);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) return toast.error(`Image must be smaller than ${MAX_PHOTO_MB} MB`);
    const reader = new FileReader();
    reader.onload = () => setSrc(reader.result);
    reader.readAsDataURL(file);
  };

  // Start with a centred square crop so "Use photo" works without dragging
  const onImageLoad = (e) => {
    const { width, height } = e.currentTarget;
    const c = centerCrop(makeAspectCrop({ unit: "%", width: 80 }, 1, width, height), width, height);
    setCrop(c);
    setPixelCrop(convertToPixelCrop(c, width, height));
  };

  const apply = () => {
    const image = imgRef.current;
    if (!image || !pixelCrop?.width) return;
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const size = Math.min(512, Math.round(pixelCrop.width * scaleX));
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    canvas
      .getContext("2d")
      .drawImage(image, pixelCrop.x * scaleX, pixelCrop.y * scaleY, pixelCrop.width * scaleX, pixelCrop.height * scaleY, 0, 0, size, size);
    canvas.toBlob(
      (blob) => {
        if (!blob) return toast.error("Couldn't process that image");
        onChange({ blob, url: URL.createObjectURL(blob) });
        setSrc(null);
      },
      "image/jpeg",
      0.9,
    );
  };

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-full bg-white/[0.04] ring-1 ring-white/10 transition hover:ring-rose-400/50"
        aria-label={preview ? "Change profile photo" : "Add profile photo"}
      >
        {preview ? (
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <Camera className="mx-auto h-5 w-5 text-white/40 transition group-hover:text-rose-300" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-medium text-white">Profile photo</p>
        <p className="mt-0.5 text-[12px] text-white/40">JPG or PNG, up to {MAX_PHOTO_MB} MB</p>
        {error && <p className="mt-1 text-[12px] text-red-300">{error}</p>}
      </div>
      {preview ? (
        <button type="button" onClick={() => onChange(null)} className="cursor-pointer rounded-lg px-3 py-1.5 text-[13px] font-medium text-white/60 hover:bg-white/[0.06] hover:text-white">
          Remove
        </button>
      ) : (
        <button type="button" onClick={() => inputRef.current?.click()} className="cursor-pointer rounded-lg border border-white/10 px-3 py-1.5 text-[13px] font-medium text-white/80 hover:bg-white/[0.06]">
          Upload
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      <AnimatePresence>
        {src && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.96, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              role="dialog"
              aria-label="Crop your photo"
              className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#111114] p-5 font-inter"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-jakarta text-lg font-semibold tracking-tight">Crop your photo</h3>
                <button type="button" onClick={() => setSrc(null)} aria-label="Cancel" className="cursor-pointer rounded-full p-1.5 text-white/50 hover:bg-white/10 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex max-h-[60vh] justify-center overflow-auto rounded-2xl bg-black">
                <ReactCrop crop={crop} onChange={(px, pct) => setCrop(pct)} onComplete={(px) => setPixelCrop(px)} aspect={1} circularCrop keepSelection>
                  <img ref={imgRef} src={src} alt="Crop preview" onLoad={onImageLoad} className="max-h-[60vh]" />
                </ReactCrop>
              </div>
              <div className="mt-4 flex gap-3">
                <button type="button" onClick={() => setSrc(null)} className="h-11 flex-1 cursor-pointer rounded-xl border border-white/10 text-sm font-medium text-white/80 hover:bg-white/[0.06]">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={apply}
                  className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-rose-500 to-red-600 text-sm font-semibold text-white"
                >
                  <Check className="h-4 w-4" /> Use photo
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Forms                                                               */
/* ------------------------------------------------------------------ */

const LoginForm = ({ onSuccess }) => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
    if (formError) setFormError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const v = validateLogin(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setLoading(true);
    try {
      const res = await axios.post("/user/login", {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      onSuccess("login", res.data);
    } catch (err) {
      const status = err.response?.status;
      setFormError(
        status === 401 || status === 404
          ? "Incorrect email or password."
          : err.response?.data?.error || "Couldn't reach the server. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <FormError message={formError} />
      <Field id="login-email" label="Email" icon={Mail} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" value={form.email} onChange={set("email")} error={errors.email} autoFocus />
      <Field
        id="login-password"
        label="Password"
        icon={Lock}
        type={show ? "text" : "password"}
        autoComplete="current-password"
        placeholder="Enter your password"
        value={form.password}
        onChange={set("password")}
        error={errors.password}
        right={<PasswordToggle shown={show} onToggle={() => setShow((s) => !s)} />}
      />
      <div className="pt-1">
        <PrimaryButton loading={loading}>
          {loading ? "Logging in…" : (
            <>
              Log in <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </PrimaryButton>
      </div>
    </form>
  );
};

const Steps = ({ step }) => (
  <div className="mb-6 flex gap-2" aria-label={`Step ${step} of 2`}>
    {[1, 2].map((n) => (
      <div key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400"
          initial={false}
          animate={{ width: step >= n ? "100%" : "0%" }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>
    ))}
  </div>
);

const SignupForm = ({ onSuccess }) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    fullName: "", username: "", email: "", password: "",
    bio: "", location: "", interests: [], photo: null,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [interestInput, setInterestInput] = useState("");
  const strength = useMemo(() => passwordStrength(form.password), [form.password]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
    if (formError) setFormError("");
  };

  const toggleInterest = (name) => {
    setForm((f) => {
      const has = f.interests.some((i) => i.toLowerCase() === name.toLowerCase());
      if (has) return { ...f, interests: f.interests.filter((i) => i.toLowerCase() !== name.toLowerCase()) };
      if (f.interests.length >= MAX_INTERESTS) {
        toast.info(`Pick up to ${MAX_INTERESTS} interests`, { toastId: "max-interests" });
        return f;
      }
      return { ...f, interests: [...f.interests, name] };
    });
  };

  const addCustomInterest = () => {
    const v = interestInput.trim().slice(0, 30);
    if (!v) return;
    if (!form.interests.some((i) => i.toLowerCase() === v.toLowerCase())) toggleInterest(v);
    setInterestInput("");
  };

  const next = (e) => {
    e.preventDefault();
    const v = validateAccount(form);
    setErrors(v);
    if (!Object.keys(v).length) setStep(2);
  };

  const create = async (e) => {
    e?.preventDefault();
    const v = validateAccount(form);
    if (Object.keys(v).length) {
      setErrors(v);
      setStep(1);
      return;
    }
    setLoading(true);
    setFormError("");
    try {
      const fd = new FormData();
      fd.append("fullName", form.fullName.trim());
      fd.append("username", form.username.trim().toLowerCase());
      fd.append("email", form.email.trim().toLowerCase());
      fd.append("password", form.password);
      if (form.bio.trim()) fd.append("bio", form.bio.trim());
      if (form.location.trim()) fd.append("location", form.location.trim());
      if (form.interests.length) fd.append("interests", JSON.stringify(form.interests));
      if (form.photo?.blob) fd.append("profilePic", form.photo.blob, "profile.jpg");

      const res = await axios.post("/user/signup", fd, { headers: { "Content-Type": "multipart/form-data" } });
      onSuccess("signup", res.data);
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.error || "";
      if (status === 409 && /email/i.test(msg)) {
        setErrors({ email: "An account with this email already exists. Try logging in." });
        setStep(1);
      } else if (status === 409 && /username/i.test(msg)) {
        setErrors({ username: "That username is taken. Try another." });
        setStep(1);
      } else if (status === 413) {
        setErrors({ photo: "That image is too large." });
      } else if (status === 400 && msg) {
        setFormError(msg);
        setStep(1);
      } else {
        setFormError("Couldn't create your account. Check your connection and try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Steps step={step} />
      <AnimatePresence mode="wait" initial={false}>
        {step === 1 ? (
          <motion.form
            key="s1"
            onSubmit={next}
            noValidate
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18 }}
            className="space-y-5"
          >
            <FormError message={formError} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="su-name" label="Name" icon={User} autoComplete="name" placeholder="Ananya Iyer" value={form.fullName} onChange={set("fullName")} error={errors.fullName} autoFocus />
              <Field id="su-username" label="Username" icon={AtSign} autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="ananya" value={form.username} onChange={set("username")} error={errors.username} />
            </div>
            <Field id="su-email" label="Email" icon={Mail} type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={set("email")} error={errors.email} />
            <div>
              <Field
                id="su-password"
                label="Password"
                icon={Lock}
                type={show ? "text" : "password"}
                autoComplete="new-password"
                placeholder={`At least ${MIN_PASSWORD} characters`}
                value={form.password}
                onChange={set("password")}
                error={errors.password}
                right={<PasswordToggle shown={show} onToggle={() => setShow((s) => !s)} />}
              />
              {strength && !errors.password && (
                <div className="mt-2.5 flex items-center gap-3">
                  <div className="flex flex-1 gap-1">
                    {[1, 2, 3, 4].map((b) => (
                      <span key={b} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${b <= strength.bars ? strength.color : "bg-white/[0.08]"}`} />
                    ))}
                  </div>
                  <span className={`w-16 text-right text-[12px] font-medium ${strength.text}`}>{strength.label}</span>
                </div>
              )}
            </div>
            <div className="pt-1">
              <PrimaryButton loading={false}>
                Continue <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </PrimaryButton>
            </div>
          </motion.form>
        ) : (
          <motion.form
            key="s2"
            onSubmit={create}
            noValidate
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.18 }}
            className="space-y-5"
          >
            <FormError message={formError} />
            <PhotoPicker
              preview={form.photo?.url}
              error={errors.photo}
              onChange={(photo) => {
                setForm((f) => ({ ...f, photo }));
                setErrors((x) => ({ ...x, photo: undefined }));
              }}
            />
            <div>
              <label htmlFor="su-bio" className="mb-2 block text-[13px] font-medium text-white/70">
                Bio <span className="text-white/30">· optional</span>
              </label>
              <textarea
                id="su-bio"
                rows={2}
                maxLength={300}
                placeholder="90s Bollywood forever. Will cry at every Karan Johar climax."
                value={form.bio}
                onChange={set("bio")}
                className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-[15px] text-white placeholder-white/25 transition hover:border-white/15 focus:border-white/25 focus:bg-white/[0.06] focus:outline-none focus:ring-4 focus:ring-rose-500/15"
              />
            </div>
            <Field id="su-location" label="City · optional" icon={MapPin} autoComplete="address-level2" placeholder="Mumbai" value={form.location} onChange={set("location")} maxLength={60} />

            <div>
              <div className="mb-2.5 flex items-baseline justify-between">
                <span className="text-[13px] font-medium text-white/70">What do you love watching?</span>
                <span className="text-[12px] tabular-nums text-white/35">
                  {form.interests.length}/{MAX_INTERESTS}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {[...SUGGESTED_INTERESTS, ...form.interests.filter((i) => !SUGGESTED_INTERESTS.includes(i))].map((name) => {
                  const on = form.interests.includes(name);
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => toggleInterest(name)}
                      aria-pressed={on}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-all duration-150 ${
                        on
                          ? "bg-white text-black shadow-[0_6px_20px_-8px_rgba(255,255,255,0.6)]"
                          : "bg-white/[0.05] text-white/60 ring-1 ring-inset ring-white/[0.08] hover:bg-white/[0.09] hover:text-white"
                      }`}
                    >
                      {on && <Check className="h-3.5 w-3.5" />}
                      {name}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  aria-label="Add your own interest"
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomInterest();
                    }
                  }}
                  maxLength={30}
                  placeholder="Add your own…"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 text-[14px] text-white placeholder-white/25 focus:border-white/25 focus:outline-none"
                />
                <button type="button" onClick={addCustomInterest} aria-label="Add interest" className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] text-white/70 hover:bg-white/[0.06]">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                aria-label="Back"
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/[0.08] text-white/70 transition hover:bg-white/[0.06] hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <PrimaryButton loading={loading}>{loading ? "Creating your account…" : "Create account"}</PrimaryButton>
            </div>
            <p className="text-center text-[12px] text-white/35">Everything on this step is optional. You can change it later.</p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const Auth = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [params, setParams] = useSearchParams();
  const mode = params.get("mode") === "signup" ? "signup" : "login";
  const redirect = safeRedirect(params.get("redirect"));
  const expired = params.get("expired") === "1" || sessionJustExpired();

  useEffect(() => {
    document.title = mode === "signup" ? "Sign up · philmyyshitt" : "Log in · philmyyshitt";
    return () => {
      document.title = "philmyyshitt · Your film diary";
    };
  }, [mode]);

  const switchMode = (m) => {
    const next = new URLSearchParams(params);
    if (m === "signup") next.set("mode", "signup");
    else next.delete("mode");
    next.delete("expired");
    setParams(next, { replace: true });
  };

  const onSuccess = (kind, data) => {
    if (!data?.token || !data?.user) {
      toast.error("Something went wrong. Please try again.");
      return;
    }
    clearSessionExpired();
    const first = (data.user.fullName || data.user.username || "").split(" ")[0];
    dispatch((kind === "signup" ? registerSuccess : loginSuccess)({ user: data.user, token: data.token }));
    toast.success(kind === "signup" ? `Welcome to philmyyshitt, ${first}! 🎬` : `Welcome back, ${first}!`);
    // isAuthenticated flips → <Navigate> below takes the user to `redirect`
  };

  if (isAuthenticated) return <Navigate to={redirect} replace />;

  return (
    <div className="relative min-h-[100svh] overflow-x-hidden bg-[#050505] font-inter text-white antialiased">
      <Aurora />

      {/* Minimal header */}
      <header className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link to="/" aria-label="philmyyshitt home" className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400">
          <Logo size={32} />
        </Link>
        <Link to="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium text-white/60 transition hover:bg-white/[0.06] hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to home
        </Link>
      </header>

      <main className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-6 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1fr_minmax(0,460px)] lg:gap-16 lg:pb-10 lg:pt-0">
        {/* Pitch + showcase (desktop) */}
        <section className="hidden lg:block">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[12px] font-medium text-white/70 backdrop-blur"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shadow-[0_0_10px_2px_rgba(251,113,133,0.7)]" />
            Your film diary
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mt-5 max-w-lg font-jakarta text-[44px] font-bold leading-[1.05] tracking-[-0.035em] xl:text-[56px]"
          >
            Your life in films,{" "}
            <span className="bg-gradient-to-r from-rose-400 via-red-400 to-orange-300 bg-clip-text text-transparent">one day at a time.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-4 max-w-md text-[16px] leading-relaxed text-white/55"
          >
            Track films and shows, give your verdict, and see what your friends are watching.
          </motion.p>
          <div className="mt-10 pr-6">
            <Showcase />
          </div>
        </section>

        {/* Form card */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-[460px]"
        >
          <div className="relative">
          {/* gradient hairline border */}
          <div aria-hidden className="absolute -inset-px rounded-[28px] bg-gradient-to-b from-white/20 via-white/[0.06] to-white/[0.02]" />
          <div className="relative rounded-[27px] bg-[#0c0c10]/80 p-6 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:p-8">
            <div className="mb-7">
              <h2 className="font-jakarta text-[28px] font-bold leading-tight tracking-[-0.03em]">
                {mode === "signup" ? "Create your account" : "Welcome back"}
              </h2>
              <p className="mt-1.5 text-[15px] text-white/50">
                {mode === "signup" ? "Start your film diary. Free, and it takes a minute." : "Log in to pick up where you left off."}
              </p>
            </div>

            {expired && mode === "login" && (
              <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-300/20 bg-amber-400/10 px-4 py-3 text-[14px] text-amber-100">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                Your session ended. Log in again to continue.
              </div>
            )}

            {/* Segmented control */}
            <div role="tablist" aria-label="Log in or sign up" className="mb-7 grid grid-cols-2 rounded-xl bg-white/[0.04] p-1 ring-1 ring-inset ring-white/[0.06]">
              {[
                { id: "login", label: "Log in" },
                { id: "signup", label: "Sign up" },
              ].map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={mode === t.id}
                  onClick={() => switchMode(t.id)}
                  className={`relative isolate h-10 cursor-pointer rounded-lg text-[14px] font-semibold transition-colors ${
                    mode === t.id ? "text-black" : "text-white/55 hover:text-white"
                  }`}
                >
                  {mode === t.id && (
                    <motion.span
                      layoutId="auth-tab"
                      className="absolute inset-0 -z-10 rounded-lg bg-white shadow-[0_4px_14px_-4px_rgba(255,255,255,0.4)]"
                      transition={{ type: "spring", stiffness: 450, damping: 36 }}
                    />
                  )}
                  {t.label}
                </button>
              ))}
            </div>

            {mode === "signup" ? <SignupForm key="signup" onSuccess={onSuccess} /> : <LoginForm key="login" onSuccess={onSuccess} />}

            <p className="mt-7 text-center text-[14px] text-white/45">
              {mode === "signup" ? "Already have an account? " : "New to philmyyshitt? "}
              <button
                type="button"
                onClick={() => switchMode(mode === "signup" ? "login" : "signup")}
                className="cursor-pointer font-semibold text-white underline decoration-white/25 underline-offset-4 transition hover:decoration-white"
              >
                {mode === "signup" ? "Log in" : "Create an account"}
              </button>
            </p>
          </div>
          </div>
          <p className="mt-6 text-center text-[12px] text-white/30">
            Film data and images from TMDB.
          </p>
        </motion.section>
      </main>
    </div>
  );
};

export default Auth;
