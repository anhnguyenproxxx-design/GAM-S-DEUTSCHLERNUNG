# German Learning Hub — web app

Chuyển đổi German Learning Hub (trước đây là 1 file HTML Claude Artifact) thành
website chạy thật: Next.js + TypeScript + Tailwind, dữ liệu lưu ở Supabase
(Postgres + Storage), triển khai trên Vercel.

**Tình trạng hiện tại: khung + nội dung đã di chuyển đầy đủ, chưa deploy.**
Mọi nội dung gốc (94 bài học, 12.360 từ vựng, 30 thành ngữ, 19 bài đọc, 29 bài
ngữ pháp, 59 đề luyện thi, 11.776 mục chính tả) đã được trích xuất và kiểm tra
toàn vẹn (xem "Đã kiểm tra" bên dưới) — bạn chỉ cần tạo tài khoản Supabase +
Vercel và chạy vài lệnh để có trang web thật.

## 1. Cài đặt chạy local

```bash
npm install
cp .env.example .env.local   # rồi điền 3 giá trị Supabase (bước 2)
npm run dev                  # http://localhost:3000
```

## 2. Tạo project Supabase

1. Vào https://supabase.com → **New project** (chọn region gần bạn, vd Singapore).
2. Vào **Project Settings → API**, copy:
   - `Project URL` → dán vào `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → dán vào `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → dán vào `SUPABASE_SERVICE_ROLE_KEY` **(không commit, không đưa vào frontend)**
3. Vào **SQL Editor**, dán toàn bộ nội dung file
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) và chạy
   (hoặc dùng Supabase CLI: `supabase db push`).

## 3. Di chuyển nội dung (migration)

Nội dung gốc đã được copy vào `content-source/` (snapshot từ Claude Artifact
cũ: `conv.js`, `all6.json`, `dik2.json`, `idioms.json`, `readinglib.json`,
`exam.js`, `grammar.js`, và 11 file mp3 trong `content-source/audio/`).

```bash
# 1. Xuất thử ra file JSON cục bộ để xem trước (không đụng tới Supabase):
node scripts/migrate-content.mjs
#    -> ghi vào supabase/seed/*.generated.json, in ra số dòng mỗi bảng để đối chiếu

# 2. Đẩy thật vào Supabase (cần SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY):
SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=xxx \
  node scripts/migrate-content.mjs --push

# 3. Upload 11 file âm thanh thật lên Supabase Storage:
SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=xxx \
  node scripts/upload-audio.mjs
```

Script migrate có thể chạy lại nhiều lần an toàn (idempotent): bảng không có
khóa tự nhiên sẽ bị xóa sạch rồi nạp lại, bảng có khóa tự nhiên (`lessons`,
`vocab_sources`, `lesson_audio`, `grammar_nodes`, `grammar_taxonomy`) dùng
upsert.

### Đã kiểm tra những gì (quan trọng, đọc trước khi tin tưởng dữ liệu)

Vì sandbox phát triển không có Docker nên không chạy được Supabase stack thật
(PostgREST/Storage) ở đây. Đã kiểm tra bằng Postgres thường cài local:

- Chạy đúng `supabase/migrations/0001_init.sql` trên Postgres 16 sạch — không lỗi cú pháp, không lỗi ràng buộc.
- Nạp toàn bộ seed đã trích xuất vào đó — **số dòng khớp 100%** với dữ liệu gốc (94 bài học, 12.360 từ, 11.776 mục chính tả, 30 thành ngữ, 19 bài đọc, 29 ngữ pháp, 59 đề thi, 11 audio).
- Kiểm tra khóa ngoại: 0 bài học trỏ tới audio không tồn tại, 0 bài đọc trỏ tới bài học không tồn tại.
- Chạy thử các câu truy vấn mà app thật sự dùng (lọc theo category, tìm từ vựng, đọc JSONB phân tích văn học, nhóm ngữ pháp) — đều ra kết quả đúng.
- `npm run build` (Next.js) chạy sạch, type-check TypeScript không lỗi.

**Chưa kiểm tra được** (cần Supabase thật, tức cần bạn tạo project trước):
Row Level Security hoạt động đúng qua PostgREST, upload Storage thật, app chạy
thật trên trình duyệt nối Supabase. Sau khi bạn tạo project và chạy bước 2–3,
nên tự mở từng mục trong nav để xác nhận — nếu có lỗi báo mình biết để sửa.

### Phát hiện lỗi dữ liệu nguồn (đã xử lý, không mất dữ liệu)

83/94 bài học (toàn bộ nhóm truyện Grimm) có trường `dlgEnd` gốc bị gán nhầm
thành một đoạn ghi chú (text) thay vì số thứ tự — lỗi từ lúc soạn nội dung
trước đây, không liên quan tới nội dung bài học. Script migrate đã: để cột
`dlg_end` (kiểu số) là `NULL` cho các bài này, **đồng thời giữ nguyên giá trị
gốc** trong `lessons.data->>'dlgEnd'` — không có chữ nào bị xóa, chỉ không ép
được vào cột kiểu số.

## 4. Tính năng đã có trong v1

- **Dashboard** theo đúng IA đã thống nhất (6 Kỹ năng · Ngữ cảnh · Luyện tập · Tiến độ).
- **Hören**: danh sách bài có audio thật, Hörverstehen & Diktat 6 cấp độ (nghe bằng giọng máy + hiện đáp án).
- **Lesen**: thư viện đọc thật + toàn bộ bài Grimm có phân tích văn học/câu hỏi thảo luận.
- **Sprechen**: bài học có hội thoại song ngữ + đề luyện nói Goethe (đọc to Redemittel bằng giọng máy).
- **Schreiben**: đề viết Goethe A1–C1, viết trực tiếp trên web, tự chấm theo từ khóa, xem bài mẫu.
- **Wortschatz**: duyệt theo nguồn/trình độ, tìm kiếm toàn bộ 12.360 từ, đánh dấu ✓ đã thuộc / ★ từ khó (lưu Supabase theo thiết bị, không cần đăng nhập).
- **Grammatik**: 29 bài ngữ pháp theo nhóm (hình thái/cú pháp/giới từ/động từ), bảng + ví dụ + công thức.
- **Context / Library / Practice**: trang tổng hợp điều hướng theo ngữ cảnh sử dụng.
- **Progress**: xem số từ đã thuộc/khó theo thiết bị.

### Chưa làm trong v1 (để tránh làm app quá phức tạp ngay từ đầu)

So với bản Claude Artifact cũ, các tính năng sau **chưa được port** (nội dung
vẫn đầy đủ trong database, chỉ là chưa có giao diện tương tác riêng):
nghe-chép-gõ theo 4 hướng (word/phrase/sentence/paragraph dictation typing),
đồng bộ mốc thời gian audio (⏱ Đồng bộ audio, nút ±3s), nhận dạng giọng nói
khi luyện Sprechen, flashcard lật thẻ, Kollokationen/Idioms riêng theo từng
bài học (đã có trong `data` jsonb, chưa render), đăng nhập đa thiết bị. Có thể
làm tiếp nếu bạn muốn — nói rõ ưu tiên cái nào trước.

## 5. Đưa code lên GitHub

```bash
git add -A
git commit -m "Initial German Learning Hub web app"
git branch -M main
git remote add origin https://github.com/<owner>/<repo>.git
git push -u origin main
```

(Nếu bạn làm việc với Claude qua claude.ai, vào Settings kết nối GitHub rồi
nhờ Claude đẩy code giúp — xem lại hội thoại.)

**Lưu ý dung lượng:** `content-source/audio/*.mp3` (~190MB) bị `.gitignore`
loại khỏi git — chúng chỉ cần có trên máy bạn để chạy
`scripts/upload-audio.mjs` một lần, không nên commit vào repo.

## 6. Deploy lên Vercel

1. Vào https://vercel.com → **New Project** → import repo GitHub vừa tạo.
2. Ở bước cấu hình, thêm 3 biến môi trường giống `.env.local` (Project Settings → Environment Variables), áp dụng cho cả Production/Preview/Development.
3. Deploy. Vercel tự nhận đây là project Next.js, không cần chỉnh build command.
4. Sau khi deploy xong, mở domain Vercel cấp, thử lần lượt từng mục nav để xác nhận dữ liệu hiển thị đúng.

## Cấu trúc thư mục

```
src/app/            trang Next.js theo route (dashboard, hoeren, lesen, ...)
src/components/     UI dùng chung + phần tương tác (quiz, đánh dấu từ, luyện đề)
src/lib/            kết nối Supabase (server/browser) + hàm truy vấn
src/types/          kiểu TypeScript cho dữ liệu đã di chuyển
supabase/migrations/  schema SQL
supabase/seed/        JSON đã trích xuất (sinh ra bởi migrate-content.mjs, không commit)
content-source/     bản sao dữ liệu gốc từ Claude Artifact cũ (đầu vào cho migration)
scripts/            script trích xuất nội dung + upload audio + test cục bộ
```
