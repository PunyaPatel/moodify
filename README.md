<div align="center">

# 📄 Moodify

### Your practical files, done in seconds.

A modern web application that generates beautifully formatted practical PDFs & DOCX files instantly — built for university students.

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Moodify-4070D0?style=for-the-badge)](https://mooodify-virid.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000?style=for-the-badge&logo=vercel)](https://mooodify-virid.vercel.app/)

</div>

---

## 🖼️ Screenshots

<div align="center">

![Homepage Hero Section](screenshots/homepage-hero.png)

![Homepage Feature Cards](screenshots/homepage-cards.png)

</div>

---

## ✨ Features

### 📝 Create a Document
Start from scratch and generate perfectly formatted practical files:
- Enter **Aim**, **Code**, and **Output** content
- Configurable **Main Heading** with alignment options (Left / Center / Right)
- Optional **Subject Name & Code** in the header
- **Enrollment Number** displayed in the header
- Customizable **Footer** with optional page numbers and alignment
- **Output section** supports both text and image uploads
- Export as **PDF** or **Word (.docx)**

### 🔧 Modify a Document
Upload and re-format an existing document:
- Upload **PDF** or **Word (.docx)** files
- Automatically **extracts** content (text, code, aim, output)
- Edit extracted fields and re-generate a freshly formatted copy
- Update **headers and footers** without affecting the original content
- Supports **PDF-to-PDF** and **DOCX-to-DOCX** modification

### 🎨 Design & UX
- **Arctic Frost** light theme with glassmorphism card effects
- Smooth **fade-in animations** and hover transitions
- Fully **responsive** layout — works on desktop, tablet, and mobile
- Clean, modern typography using **Outfit** font family

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 16** | React framework with App Router |
| **React 19** | UI component library |
| **pdf-lib** | PDF generation & modification |
| **pdfjs-dist** | PDF text extraction & parsing |
| **docx** | Word document (.docx) generation |
| **mammoth** | Word document (.docx) parsing |
| **Vercel** | Deployment & hosting |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- npm, yarn, pnpm, or bun

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/PunyaPatel/moodify.git
   cd moodify/app-code
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:3000
   ```

### Build for Production

```bash
npm run build
npm start
```

---

## 📁 Project Structure

```
moodify/
└── app-code/
    ├── app/
    │   ├── layout.js          # Root layout with header & footer
    │   ├── page.js            # Homepage with mode selection
    │   ├── globals.css        # Global styles & design system
    │   ├── create/
    │   │   └── page.js        # Create document form
    │   └── modify/
    │       └── page.js        # Modify document form
    ├── utils/
    │   ├── pdfGenerator.js    # PDF creation from scratch
    │   ├── pdfModifier.js     # PDF header/footer modification
    │   ├── pdfParser.js       # PDF text extraction
    │   ├── docxGenerator.js   # Word document generation
    │   └── downloadHelper.js  # File download utility
    ├── public/                # Static assets
    └── screenshots/           # README screenshots
```

---

## 🌐 Deployment

This app is deployed on **Vercel** and available at:

🔗 **[https://mooodify-virid.vercel.app/](https://mooodify-virid.vercel.app/)**

To deploy your own instance:

1. Push your code to GitHub
2. Import the repository on [Vercel](https://vercel.com)
3. Set the **Root Directory** to `app-code`
4. Deploy — Vercel auto-detects Next.js

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

**Made with ❤️ by [Punya Patel](https://github.com/PunyaPatel)**

*Crafted for University Students*

</div>
