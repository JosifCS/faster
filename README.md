# Faster 📖⚡

A modern speed reading application using the Rapid Serial Visual Presentation (RSVP) technique to help you read faster and more efficiently.

## 🌐 Live Demo

Try it now at [fast-r.vercel.app](https://fast-r.vercel.app)

## 🎯 What is RSVP?

Rapid Serial Visual Presentation (RSVP) is a scientifically-backed reading method where words are displayed one at a time in the same position on the screen. This eliminates the need for eye movement across lines of text, reducing reading time and improving focus. By presenting words sequentially at a controlled pace, RSVP allows readers to process information faster while maintaining comprehension.

## ✨ Features

- **📁 File Upload Support** - Import your own TXT files for speed reading
- **💾 Local Storage** - All files are stored securely in your browser using IndexedDB
- **⚡ Adjustable Speed** - Control your reading pace with customizable WPM (words per minute)
- **📱 Responsive Design** - Works seamlessly on desktop and mobile devices

## 🚀 Tech Stack

- **Framework** - [Next.js 15](https://nextjs.org/) with App Router
- **Language** - [TypeScript](https://www.typescriptlang.org/)
- **Styling** - [Tailwind CSS](https://tailwindcss.com/)
- **Components** - Custom UI components with Radix UI primitives
- **i18n** - [next-intl](https://next-intl-docs.vercel.app/) for internationalization
- **Storage** - IndexedDB for client-side data persistence
- **Package Manager** - pnpm

## 🛠️ Development

This project was built with the assistance of **GitHub Copilot**, leveraging AI-powered code suggestions to accelerate development and improve code quality.

### Getting Started

1. Clone the repository

```bash
git clone https://github.com/JosifCS/faster.git
cd faster
```

2. Install dependencies

```bash
pnpm install
```

3. Run the development server

```bash
pnpm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
pnpm run build
pnpm start
```

## 📖 How to Use

1. **Upload a Document** - Click on the library and upload a TXT file
2. **Open Your Text** - Select the text you want to read from your library
3. **Start Reading** - Click play and adjust the speed to your preference
4. **Track Progress** - Your reading position is automatically saved

Built with ❤️ using Next.js and GitHub Copilot
