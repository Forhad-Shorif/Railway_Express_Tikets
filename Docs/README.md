# Bangladesh Railway E-Ticketing — Agent Prompt Pack

এই প্যাকটি একটি **ডেমো/প্রজেক্ট-স্কেল বাংলাদেশ রেলওয়ে ই-টিকিটিং সিস্টেম** ধাপে ধাপে তৈরি করার জন্য। এটি বাংলাদেশ রেলওয়ের সরকারি সিস্টেমের নকল নয়; নিজস্ব UI, ডেটা মডেল ও বুকিং ফ্লো ব্যবহার করবে।

## কী আছে
- `A1`–`A10`: ধারাবাহিক, ছোট ও scope-নির্দিষ্ট coding-agent prompt।
- `ARCHITECTURE.md`: সামগ্রিক আর্কিটেকচার, ডেটা মডেল, API, রোল, ফ্লোচার্ট।
- `MAINTENANCE.md`: টেক স্ট্যাক, নিয়ম, রান/টেস্ট/রক্ষণাবেক্ষণ।
- `PROMPT-RUN-ORDER.md`: কোন ফাইল কখন agent-কে দিতে হবে।

## শুরুর নিয়ম
1. নতুন empty repository খুলুন।
2. প্রথমে `ARCHITECTURE.md` ও `MAINTENANCE.md` পড়ান।
3. তারপর A1 থেকে A10 একবারে একটি করে দিন। প্রতিটি ধাপ শেষ ও টেস্ট না করে পরের ধাপে যাবেন না।
4. Agent-কে আগে বিদ্যমান ফাইল পড়তে বলুন; অপ্রয়োজনীয় ফাইল overwrite করতে নিষেধ করুন।
5. প্রতিটি ধাপে শেষে পরিবর্তিত ফাইল, চালানোর কমান্ড, টেস্টের ফল এবং বাকি কাজ লিখতে বলুন।

## স্থির সিদ্ধান্ত
- Monorepo: একই root-এর মধ্যে `apps/web`, `apps/api`, `docs`।
- Web: Next.js App Router, `http://localhost:3000`
- API: Node.js + Express, `http://localhost:8000`
- Database: MongoDB
- Authentication: Better Auth; role authorization API-তে enforce হবে।
- Roles: `ADMIN`, `OPERATOR`, `USER`
- ভাষা: UI-তে বাংলা ও ইংরেজি-সমর্থনযোগ্য; প্রথম সংস্করণে বাংলা-প্রাধান্য।
- সময়: API/database-এ UTC/ISO; UI-তে `Asia/Dhaka`।
- পেমেন্ট: প্রথম সংস্করণে mock/manual status; বাস্তব পেমেন্ট গেটওয়ে নয়।
- স্টেশন-ভিত্তিক সার্চ: জেলা একটি filter/metadata; প্রত্যেক জেলায় রেলস্টেশন আছে এমন দাবি করা যাবে না।

## গুরুত্বপূর্ণ বাস্তবতা
এই প্রজেক্টে seed/demo station data ব্যবহার করুন। বাংলাদেশের সব জেলা দেখাতে হলে প্রতিটি জেলার জন্য যাচাইকৃত station mapping আলাদা করে যোগ করতে হবে। কোনো স্টেশন/রুট/সময়কে সরকারি বা live তথ্য বলে দেখাবেন না, যতক্ষণ না অনুমোদিত data source দিয়ে যাচাই করা হয়েছে।
