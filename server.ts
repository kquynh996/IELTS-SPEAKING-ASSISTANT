import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Gemini SDK lazily to avoid crashing on startup if API key is missing.
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(clientApiKey?: string): GoogleGenAI | null {
  const apiKey = clientApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not configured or is placeholder. Using pre-seeded database.");
    return null;
  }
  if (apiKey === process.env.GEMINI_API_KEY) {
    if (!aiClient) {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Pre-seeded IELTS Speaking Part 3 Database (B1-B2 CEFR level matching the required PEE structure)
const PRESEEDED_IDEAS: Record<string, any> = {
  "how-technology-changed-communication": {
    question: "How has technology changed the way we communicate with each other?",
    ideas: [
      {
        title: "Instant and global connectivity (Kết nối tức thì và toàn cầu)",
        point: {
          en: "Technology has made it extremely easy to contact anyone instantly, regardless of distance.",
          vi: "Công nghệ giúp việc liên lạc với bất kỳ ai trở nên cực kỳ dễ dàng và tức thì, bất kể khoảng cách."
        },
        explanation: {
          en: "We can use social media apps and messaging platforms to send texts, share pictures, or make video calls in just a few seconds.",
          vi: "Chúng ta có thể dùng các ứng dụng mạng xã hội và nhắn tin để gửi tin nhắn, chia sẻ hình ảnh hoặc gọi video chỉ trong vài giây."
        },
        example: {
          en: "For instance, I can make a high-quality video call to my friend who is studying abroad in Australia using only my smartphone.",
          vi: "Ví dụ, tôi có thể gọi video chất lượng cao cho người bạn đang du học ở Úc chỉ bằng chiếc điện thoại thông minh của mình."
        }
      },
      {
        title: "Reduction in face-to-face interactions (Giảm tương tác trực tiếp)",
        point: {
          en: "On the negative side, modern technology sometimes reduces direct real-life conversations.",
          vi: "Về mặt tiêu cực, công nghệ hiện đại đôi khi làm giảm các cuộc trò chuyện trực tiếp ngoài đời thực."
        },
        explanation: {
          en: "People are often glued to their screens when they are together, which can make their relationships less personal.",
          vi: "Mọi người thường dán mắt vào màn hình khi ở cạnh nhau, điều này có thể làm giảm sự gắn kết thân thiết trong các mối quan hệ."
        },
        example: {
          en: "For example, when I go to a cafe with friends, many of us spend time checking notifications instead of talking to each other.",
          vi: "Ví dụ, khi đi cà phê với bạn bè, nhiều người trong chúng tôi dành thời gian lướt thông báo thay vì trò chuyện với nhau."
        }
      }
    ],
    vocabulary: [
      {
        phrase: "instant connectivity",
        ipa: "/ˈɪnstənt ˌkɒnɛkˈtɪvɪti/",
        definition: {
          en: "The ability to connect with others immediately through digital networks.",
          vi: "Khả năng kết nối ngay lập tức với người khác qua mạng kỹ thuật số."
        },
        example: "The internet provides instant connectivity for people around the world."
      },
      {
        phrase: "glued to the screen",
        ipa: "/ɡluːd tuː ðə skriːn/",
        definition: {
          en: "Paying undivided attention to a smartphone, tablet, or computer screen.",
          vi: "Chăm chú nhìn vào màn hình điện thoại hoặc máy tính mà không rời mắt."
        },
        example: "Many teenagers are glued to their screens for several hours a day."
      },
      {
        phrase: "face-to-face interaction",
        ipa: "/feɪs tuː feɪs ˌɪntərˈækʃən/",
        definition: {
          en: "Direct, personal communication between people in the same physical space.",
          vi: "Sự tương tác, giao tiếp trực tiếp ngoài đời thực."
        },
        example: "Virtual meetings are convenient, but they cannot replace face-to-face interaction."
      }
    ],
    fluencyTip: {
      en: "To give yourself time to think, start with a natural introductory phrase like: 'That's a very interesting question. Personally, I would say that...'",
      vi: "Để có thêm thời gian suy nghĩ, hãy bắt đầu bằng cụm từ mở đầu tự nhiên như: 'That's a very interesting question. Personally, I would say that...'"
    }
  },
  "smartphone-dependency": {
    question: "Do you think some people are too dependent on smartphones?",
    ideas: [
      {
        title: "Disruption of daily habits and duties (Gián đoạn thói quen và trách nhiệm hàng ngày)",
        point: {
          en: "Yes, many individuals rely so much on smartphones that it disrupts their daily activities.",
          vi: "Có, nhiều cá nhân phụ thuộc vào điện thoại nhiều đến mức làm gián đoạn các hoạt động hàng ngày."
        },
        explanation: {
          en: "They constantly check for notifications and browse social media, which reduces their concentration and productivity.",
          vi: "Họ liên tục kiểm tra thông báo và lướt mạng xã hội, điều này làm giảm sự tập trung và năng suất làm việc."
        },
        example: {
          en: "For instance, students often put off studying or doing homework because they are distracted by mobile games or TikTok videos.",
          vi: "Ví dụ, học sinh thường trì hoãn việc học hoặc làm bài tập vì bị phân tâm bởi trò chơi di động hoặc video TikTok."
        }
      },
      {
        title: "Loss of basic survival skills (Mất đi các kỹ năng sinh tồn cơ bản)",
        point: {
          en: "Additionally, people depend on phones for basic tasks that they used to do independently.",
          vi: "Ngoài ra, mọi người phụ thuộc vào điện thoại cho các công việc cơ bản mà trước đây họ có thể tự làm độc lập."
        },
        explanation: {
          en: "We use navigation apps for simple directions or calculators for basic math, meaning we do not train our brains anymore.",
          vi: "Chúng ta dùng ứng dụng bản đồ để tìm đường đơn giản hoặc máy tính để tính toán cơ bản, nghĩa là chúng ta không còn rèn luyện trí não nữa."
        },
        example: {
          en: "For example, without Google Maps, many people would feel completely lost even in their own city.",
          vi: "Ví dụ, nếu không có Google Maps, nhiều người sẽ cảm thấy hoàn toàn lạc lõng ngay cả trong thành phố của chính họ."
        }
      }
    ],
    vocabulary: [
      {
        phrase: "rely heavily on",
        ipa: "/rɪˈlaɪ ˈhɛvɪli ɒn/",
        definition: {
          en: "To depend excessively on someone or something.",
          vi: "Phụ thuộc hoặc dựa dẫm rất nhiều vào cái gì."
        },
        example: "Modern workers rely heavily on high-speed internet to complete their tasks."
      },
      {
        phrase: "put off",
        ipa: "/pʊt ɒf/",
        definition: {
          en: "To delay doing something until a later date; to procrastinate.",
          vi: "Trì hoãn một công việc nào đó."
        },
        example: "It's best not to put off your IELTS preparation until the last month."
      },
      {
        phrase: "get distracted",
        ipa: "/ɡɛt dɪsˈtræktɪd/",
        definition: {
          en: "To lose focus on what you are doing because of something else.",
          vi: "Bị phân tâm, mất tập trung vì một tác nhân bên ngoài."
        },
        example: "I easily get distracted by messages when I try to read books."
      }
    ],
    fluencyTip: {
      en: "When you want to contrast two ideas, use simple linking words like: 'On one hand... but on the other hand...' or 'Although some people think..., I believe that...'",
      vi: "Khi muốn so sánh hai ý kiến trái ngược, hãy dùng cụm từ nối đơn giản như: 'On one hand... but on the other hand...' hoặc 'Although some people think..., I believe that...'"
    }
  },
  "higher-education-success": {
    question: "Is higher education necessary for success in life nowadays?",
    ideas: [
      {
        title: "Provides structured knowledge and certifications (Cung cấp kiến thức bài bản và bằng cấp)",
        point: {
          en: "Going to university is still highly valuable because it provides deep specialized knowledge.",
          vi: "Học đại học vẫn rất có giá trị vì nó cung cấp kiến thức chuyên môn sâu sắc."
        },
        explanation: {
          en: "Many professional careers, such as medicine, engineering, or law, absolutely require a formal degree as proof of qualification.",
          vi: "Nhiều ngành nghề chuyên môn, như y khoa, kỹ thuật, hoặc luật, bắt buộc phải có bằng cấp chính quy để chứng minh năng lực."
        },
        example: {
          en: "For example, you cannot work as a doctor in a hospital without completing years of formal medical school education.",
          vi: "Ví dụ, bạn không thể làm bác sĩ tại bệnh viện nếu không hoàn thành nhiều năm đào tạo chính quy trường y."
        }
      },
      {
        title: "Alternative routes to success are available (Có các con đường thành công thay thế khác)",
        point: {
          en: "However, a university degree is no longer the only pathway to financial success.",
          vi: "Tuy nhiên, bằng đại học không còn là con đường duy nhất dẫn đến thành công tài chính."
        },
        explanation: {
          en: "In the digital age, people can learn practical skills like coding, design, or business through short vocational courses or self-study.",
          vi: "Trong thời đại kỹ thuật số, mọi người có thể tự học các kỹ năng thực tế như lập trình, thiết kế, hoặc kinh doanh qua các khóa học nghề ngắn hạn."
        },
        example: {
          en: "For instance, many successful content creators or online business owners never graduated from university.",
          vi: "Ví dụ, nhiều người sáng tạo nội dung hoặc chủ doanh nghiệp trực tuyến thành công chưa từng tốt nghiệp đại học."
        }
      }
    ],
    vocabulary: [
      {
        phrase: "formal degree",
        ipa: "/ˈfɔːməl dɪˈɡriː/",
        definition: {
          en: "An official qualification awarded by a university after completing studies.",
          vi: "Bằng cấp chính quy được cấp bởi trường đại học."
        },
        example: "Many employers still prefer candidates who hold a formal degree."
      },
      {
        phrase: "practical skills",
        ipa: "/ˈpræktɪkəl skɪlz/",
        definition: {
          en: "Skills that can be applied directly to solve real-world problems or perform job tasks.",
          vi: "Kỹ năng thực tế có thể áp dụng trực tiếp vào công việc."
        },
        example: "Coding bootcamps focus mostly on teaching practical skills."
      },
      {
        phrase: "pathway to success",
        ipa: "/ˈpɑːθweɪ tuː səkˈsɛs/",
        definition: {
          en: "A route or series of actions that leads to a positive result in life.",
          vi: "Con đường dẫn đến sự thành công."
        },
        example: "Dedication and continuous learning represent a secure pathway to success."
      }
    ],
    fluencyTip: {
      en: "Instead of saying 'I think' repeatedly, try B1-B2 level alternatives like: 'In my view, ...', 'From my perspective, ...', or 'It seems to me that ...'",
      vi: "Thay vì lặp đi lặp lại 'I think', hãy thử các cụm từ trình độ B1-B2 thay thế như: 'In my view, ...', 'From my perspective, ...', hoặc 'It seems to me that ...'"
    }
  },
  "online-vs-traditional-learning": {
    question: "How does online learning compare with traditional classroom learning?",
    ideas: [
      {
        title: "Flexibility and convenience of online learning (Sự linh hoạt và tiện lợi của học trực tuyến)",
        point: {
          en: "Online learning offers unparalleled flexibility because students can study from anywhere at any time.",
          vi: "Học trực tuyến mang lại sự linh hoạt vượt trội vì học viên có thể học ở mọi nơi, mọi lúc."
        },
        explanation: {
          en: "This saves travel time and allows people to balance their studies with personal schedules or part-time work.",
          vi: "Điều này giúp tiết kiệm thời gian đi lại và cho phép mọi người cân bằng việc học với lịch trình cá nhân hoặc công việc bán thời gian."
        },
        example: {
          en: "For instance, instead of waking up early to commute, I can sit at my desk and join an English class online in my pajamas.",
          vi: "Ví dụ, thay vì phải dậy sớm để di chuyển, tôi có thể ngồi tại bàn học và tham gia lớp tiếng Anh trực tuyến ngay cả khi mặc đồ ngủ."
        }
      },
      {
        title: "Social connection in traditional classrooms (Sự kết nối xã hội ở lớp học truyền thống)",
        point: {
          en: "On the other hand, traditional learning is much better for social skills and networking.",
          vi: "Mặt khác, lớp học truyền thống tốt hơn nhiều cho việc phát triển kỹ năng xã hội và mở rộng mối quan hệ."
        },
        explanation: {
          en: "In-person interaction with teachers and classmates helps build stronger relationships and supports teamwork.",
          vi: "Tương tác trực tiếp với giáo viên và bạn học giúp xây dựng các mối quan hệ bền vững hơn và hỗ trợ làm việc nhóm tốt hơn."
        },
        example: {
          en: "For example, physical debates and group presentations in a classroom allow us to make friends more easily than zoom chats.",
          vi: "Ví dụ, các cuộc tranh luận trực tiếp và thuyết trình nhóm trong lớp giúp chúng tôi kết bạn dễ dàng hơn là nhắn tin qua Zoom."
        }
      }
    ],
    vocabulary: [
      {
        phrase: "save travel time",
        ipa: "/seɪv ˈtrævəl taɪm/",
        definition: {
          en: "To reduce the amount of time spent commuting from one place to another.",
          vi: "Tiết kiệm thời gian đi lại, di chuyển."
        },
        example: "Working from home helps employees save travel time and focus more on their health."
      },
      {
        phrase: "in-person interaction",
        ipa: "/ɪn ˈpɜːsən ˌɪntərˈækʃən/",
        definition: {
          en: "Communication with someone physically present.",
          vi: "Tương tác, giao tiếp mặt đối mặt trực tiếp."
        },
        example: "No amount of emails can replace the warmth of an in-person interaction."
      },
      {
        phrase: "balance studies with work",
        ipa: "/ˈbæləns ˈstʌdiz wɪð wɜːk/",
        definition: {
          en: "To manage time successfully between educational responsibilities and a job.",
          vi: "Cân bằng giữa việc học tập và công việc."
        },
        example: "It can be difficult to balance studies with work, but online courses make it easier."
      }
    ],
    fluencyTip: {
      en: "To introduce a counter-point smoothly, try: 'While there are clear advantages to studying online, we should also consider the benefits of traditional settings.'",
      vi: "Để giới thiệu một quan điểm ngược lại một cách mượt mà, hãy thử: 'While there are clear advantages to studying online, we should also consider the benefits of traditional settings.'"
    }
  }
};

// API Route to generate ideas using Gemini or pre-seeded database
app.post("/api/generate-ideas", async (req, res) => {
  const { question, topicId, targetLevel = "intermediate" } = req.body;

  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "Question parameter is required and must be a string." });
  }

  // 1. Try to find if we have pre-seeded data matching the topicId or question keywords
  const normalizedQuery = question.toLowerCase().trim();
  let selectedPreseeded = null;

  if (topicId && PRESEEDED_IDEAS[topicId]) {
    selectedPreseeded = PRESEEDED_IDEAS[topicId];
  } else {
    // Search preseeded keys for matches in the user's question
    for (const key of Object.keys(PRESEEDED_IDEAS)) {
      const preData = PRESEEDED_IDEAS[key];
      // If question is a direct match, or query contains major keywords
      if (
        normalizedQuery.includes(preData.question.toLowerCase()) ||
        (key === "how-technology-changed-communication" && (normalizedQuery.includes("technology") || normalizedQuery.includes("communicate") || normalizedQuery.includes("communication"))) ||
        (key === "smartphone-dependency" && (normalizedQuery.includes("phone") || normalizedQuery.includes("smartphone") || normalizedQuery.includes("dependent"))) ||
        (key === "higher-education-success" && (normalizedQuery.includes("university") || normalizedQuery.includes("education") || normalizedQuery.includes("degree") || normalizedQuery.includes("success"))) ||
        (key === "online-vs-traditional-learning" && (normalizedQuery.includes("online") || normalizedQuery.includes("traditional") || normalizedQuery.includes("classroom") || normalizedQuery.includes("learning")))
      ) {
        selectedPreseeded = preData;
        break;
      }
    }
  }

  // If the user has NOT provided an active custom API key and we have a preseeded match, return it instantly!
  const clientApiKey = req.headers["x-gemini-api-key"] as string | undefined;
  const ai = getGeminiClient(clientApiKey);
  if (!ai) {
    if (selectedPreseeded) {
      return res.json({ ...selectedPreseeded, source: "offline-database" });
    }
    
    // Customize the offline fallback mock response based on the topic input
    const cleanTopic = question.trim().replace(/[?.!]/g, "");
    const topicCapitalized = cleanTopic.charAt(0).toUpperCase() + cleanTopic.slice(1);

    // If no preseeded match and no API key, let's return a nice mocked result for their custom question so they can preview the app
    return res.json({
      question: question,
      ideas: [
        {
          title: `Convenience and efficiency of ${topicCapitalized} (Sự thuận tiện và hiệu quả của ${cleanTopic})`,
          point: {
            en: `This aspect of ${cleanTopic} has a great impact on our daily convenience and personal efficiency.`,
            vi: `Khía cạnh này của ${cleanTopic} ảnh hưởng lớn đến sự thuận tiện hàng ngày và hiệu quả cá nhân của chúng ta.`
          },
          explanation: {
            en: "It helps people resolve problems faster and saves them time to focus on other essential aspects of life.",
            vi: "Nó giúp mọi người giải quyết vấn đề nhanh hơn và tiết kiệm thời gian để tập trung vào các khía cạnh quan trọng khác của cuộc sống."
          },
          example: {
            en: `For instance, using modern methods related to ${cleanTopic} can save hours of commuting or manual work every week.`,
            vi: `Ví dụ, sử dụng các phương pháp hiện đại liên quan đến ${cleanTopic} có thể tiết kiệm hàng giờ đi lại hoặc làm việc thủ công mỗi tuần.`
          }
        },
        {
          title: `Social awareness about ${topicCapitalized} (Nhận thức xã hội về ${cleanTopic})`,
          point: {
            en: `Additionally, focusing on ${cleanTopic} encourages better social awareness and responsibility among the public.`,
            vi: `Ngoài ra, tập trung vào ${cleanTopic} thúc đẩy nhận thức xã hội và trách nhiệm tốt hơn trong cộng đồng.`
          },
          explanation: {
            en: "When communities collaborate on this, it builds a positive environment and promotes stronger connections.",
            vi: "Khi các cộng đồng hợp tác cùng thực hiện điều này, nó sẽ tạo dựng một môi trường tích cực và thúc đẩy các kết nối bền chặt hơn."
          },
          example: {
            en: `For example, local campaigns about ${cleanTopic} usually bring people together to solve shared challenges.`,
            vi: `Ví dụ, các chiến dịch địa phương về ${cleanTopic} thường giúp gắn kết mọi người để cùng giải quyết các thử thách chung.`
          }
        }
      ],
      vocabulary: [
        {
          phrase: "play a vital role",
          ipa: "/pleɪ eɪ ˈvaɪtl rəʊl/",
          definition: {
            en: "To be extremely important or necessary for something to succeed.",
            vi: "Đóng vai trò cực kỳ quan trọng hoặc thiết yếu cho thành công."
          },
          example: `Understanding ${cleanTopic} plays a vital role in building social responsibility.`
        },
        {
          phrase: "save valuable time",
          ipa: "/seɪv ˈvæljʊəbl taɪm/",
          definition: {
            en: "To avoid wasting time that can be used for important tasks.",
            vi: "Tiết kiệm khoảng thời gian quý giá có thể dùng cho việc khác."
          },
          example: "Automated tools help us save valuable time in our studies."
        },
        {
          phrase: "collaborate closely",
          ipa: "/kəˈlæbəreɪt ˈkləʊsli/",
          definition: {
            en: "To work together carefully and intensively with other people to achieve a goal.",
            vi: "Hợp tác chặt chẽ cùng nhau để đạt mục tiêu."
          },
          example: "Students should collaborate closely on group projects to achieve high scores."
        }
      ],
      fluencyTip: {
        en: "To sound natural, you can use conversational fillers when answering: 'Well, to be honest, I've never thought about this deeply before, but off the top of my head...'",
        vi: "Để phát âm tự nhiên, bạn có thể dùng các từ đệm khi trả lời: 'Well, to be honest, I've never thought about this deeply before, but off the top of my head...'"
      },
      source: "offline-fallback-mock"
    });
  }

  // 2. If API Client is available, let's call the real Gemini API to generate custom ideas!
  try {
    const isAdvanced = targetLevel === "advanced";
    const levelLabel = isAdvanced ? "CEFR C1-C2 advanced level" : "CEFR B1-B2 intermediate level";
    const vocabInstruction = isAdvanced 
      ? `Provide 3 to 5 C1-C2 level advanced collocations, academic words, or high-scoring formal idioms related to the topic. For each vocabulary item, provide the phrase, its IPA phonetic transcription, an English and Vietnamese definition, and a practical English example sentence.`
      : `Provide 3 to 5 B1-B2 level common collocations or high-scoring but easy-to-pronounce phrases related to the topic. For each vocabulary item, provide the phrase, its IPA phonetic transcription, an English and Vietnamese definition, and a practical English example sentence.`;
    const outlineInstruction = isAdvanced
      ? `Generate EXACTLY 2 distinct speaking ideas (Idea 1 and Idea 2) formatted strictly inside the PEE framework, using advanced compound-complex structures, varied academic linking words, and high-level argumentation.`
      : `Generate EXACTLY 2 distinct speaking ideas (Idea 1 and Idea 2) formatted strictly inside the PEE framework, using clear compound and complex sentences. Avoid overly academic, complex, or obscure words (e.g. use "harmful" instead of "detrimental").`;

    const prompt = `You are a professional "IELTS Speaking Idea Architect" specializing in the ${levelLabel}.
Your task is to analyze the input provided below, which can be either a specific IELTS Speaking Part 3 question OR a general topic/keyword (e.g., "artificial intelligence", "education", "job satisfaction").

If the input is a general topic/keyword rather than a specific question (e.g. it is short, lacks a question mark, or is a noun phrase), please first formulate a typical, high-scoring IELTS Speaking Part 3 question related to that topic (e.g. for "renewable energy", formulate "Do you think governments should invest more in renewable energy sources?").
Then, generate high-quality speaking ideas and vocabulary based on that question, following these guidelines strictly:

1. LEVEL CONTROL: Use vocabulary and grammar suitable for ${levelLabel}. ${isAdvanced ? 'Showcase high-level lexical resource, formal expressions, and precise academic phrasing.' : 'Avoid overly academic, complex, or obscure words. Use clear, natural, and accessible English.'}
2. PEE STRUCTURE: ${outlineInstruction}
   - Point: State the main direct claim concisely in 1 sentence.
   - Explanation: Explain the cause-and-effect relationship logically in 1-2 sentences.
   - Example: Give a realistic, relatable, real-world everyday life example.
3. BILINGUAL CONTENT: For the Point, Explanation, and Example, provide both the English version ("en") and a high-quality, friendly Vietnamese translation ("vi") so the student can compare and understand the core concept deeply.
4. ESSENTIAL VOCABULARY: ${vocabInstruction}
5. FLUENCY TIP: Give 1 actionable Vietnamese/English tip on speaking strategies (transitions, gaining thinking time, managing pauses) suitable for the ${levelLabel}.

Here is the Input (IELTS Speaking Part 3 Question or Topic):
"${question}"

Generate the response in JSON format. The response MUST strictly match this JSON schema structure:
{
  "question": "string (If the input was a specific question, return it. If the input was a general topic, return the formulated IELTS Speaking Part 3 question that you created)",
  "ideas": [
    {
      "title": "string (A short, catchy english title with vietnamese translation in parentheses, e.g., 'Aesthetic design (Thiết kế thẩm mỹ)')",
      "point": {
        "en": "string (English Point)",
        "vi": "string (Vietnamese Point)"
      },
      "explanation": {
        "en": "string (English Explanation)",
        "vi": "string (Vietnamese Explanation)"
      },
      "example": {
        "en": "string (English Example)",
        "vi": "string (Vietnamese Example)"
      }
    }
  ],
  "vocabulary": [
    {
      "phrase": "string (the collocation/phrase)",
      "ipa": "string (IPA pronunciation)",
      "definition": {
        "en": "string (English definition)",
        "vi": "string (Vietnamese definition)"
      },
      "example": "string (practical English sentence)"
    }
  ],
  "fluencyTip": {
    "en": "string (English tips)",
    "vi": "string (Vietnamese tips)"
  }
}

Respond ONLY with the raw JSON content. Do not wrap it in markdown block tags like \`\`\`json or \`\`\`. Ensure the JSON is perfectly valid and parseable.`;

    const clientModel = req.body.model || "gemini-3-flash-preview";
    const fallbackSequence = [clientModel];
    if (!fallbackSequence.includes("gemini-3-flash-preview")) fallbackSequence.push("gemini-3-flash-preview");
    if (!fallbackSequence.includes("gemini-3-pro-preview")) fallbackSequence.push("gemini-3-pro-preview");
    if (!fallbackSequence.includes("gemini-2.5-flash")) fallbackSequence.push("gemini-2.5-flash");

    const actualModels = fallbackSequence.map(m => {
      const clean = m.toLowerCase().trim();
      if (clean.includes("gemini-3-flash")) return "gemini-3.5-flash";
      if (clean.includes("gemini-3-pro")) return "gemini-3.5-flash";
      if (clean.includes("gemini-2.5-flash")) return "gemini-2.0-flash";
      return m;
    });

    let result = null;
    let lastError: any = null;
    let successfulModel = "";

    for (const targetModel of actualModels) {
      try {
        const response = await ai.models.generateContent({
          model: targetModel,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.7,
          },
        });

        const responseText = response.text || "";
        const cleanJsonString = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        result = JSON.parse(cleanJsonString);
        successfulModel = targetModel;
        break;
      } catch (err: any) {
        console.warn(`Model ${targetModel} failed: ${err.message}. Trying next fallback...`);
        lastError = err;
      }
    }

    if (!result) {
      throw lastError || new Error("All fallback models failed to generate content.");
    }

    return res.json({ ...result, source: "gemini-api", modelUsed: successfulModel });

  } catch (error: any) {
    console.error("Gemini AI API Call failed:", error);
    // If the API call fails, fallback to preseeded or fallback mocked data
    if (selectedPreseeded) {
      return res.json({ ...selectedPreseeded, source: "offline-fallback-after-error" });
    }
    const errStatus = error.status || error.message || "UNKNOWN_ERROR";
    return res.status(500).json({
      error: "Failed to generate ideas through Gemini API.",
      details: errStatus
    });
  }
});

// API Route to evaluate a student's response transcript
app.post("/api/evaluate-answer", async (req, res) => {
  const { question, userTranscript, targetLevel = "intermediate", audio, mimeType } = req.body;
  const clientApiKey = req.headers["x-gemini-api-key"] as string | undefined;

  if (!question) {
    return res.status(400).json({ error: "Question parameter is required." });
  }

  if ((!userTranscript || userTranscript.trim() === "") && !audio) {
    return res.status(400).json({ error: "Either userTranscript or audio must be provided." });
  }

  const ai = getGeminiClient(clientApiKey);
  if (!ai) {
    if (audio) {
      return res.status(400).json({
        error: "Audio transcription requires a Gemini API Key.",
        details: "Vui lòng cấu hình và lưu Gemini API Key của bạn ở góc trên bên phải màn hình để thực hiện nhận diện và đánh giá trực tiếp từ giọng nói."
      });
    }

    // Return a nice static mock evaluation when Gemini API Key is missing so the practice features still work!
    const length = userTranscript.split(/\s+/).length;
    let feedbackScore = "B1";
    if (length > 40) {
      feedbackScore = "B2";
    } else if (length > 20) {
      feedbackScore = "B1+";
    }

    return res.json({
      score: feedbackScore,
      strengths: [
        "Bạn đã trả lời trực tiếp câu hỏi và đưa ra quan điểm cá nhân rõ ràng.",
        "Từ vựng sử dụng thực tế và phù hợp để diễn đạt các ý chính cơ bản."
      ],
      weaknesses: [
        "Thiếu các từ nối chuyển ý giữa các phần Point - Explain - Example (ví dụ: 'Specifically', 'This is because...').",
        "Cấu trúc ngữ pháp còn lặp lại nhiều cụm từ cơ bản như 'I think'."
      ],
      polishedVersion: `Honestly, that is a tough question to answer, but in my view, ${question.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, "")} because it makes things much easier for us. For example, we can save a lot of time in our daily routines and focus on more important duties. This is why people should try to balance it carefully.`,
      corrections: [
        {
          original: "I think",
          improved: "In my opinion / From my perspective",
          reason: "Để đa dạng hóa từ vựng và tự tin hơn ở trình độ B1-B2 CEFR."
        }
      ],
      suggestedVocab: [
        {
          phrase: "play a vital role",
          ipa: "/pleɪ eɪ ˈvaɪtl rəʊl/",
          definition: {
            en: "To be extremely important or necessary for something to succeed.",
            vi: "Đóng vai trò cực kỳ quan trọng hoặc thiết yếu cho thành công."
          },
          example: "Practicing regularly plays a vital role in improving speaking skills."
        },
        {
          phrase: "express a viewpoint",
          ipa: "/ɪksˈprɛs eɪ ˈvjuːpɔɪnt/",
          definition: {
            en: "To state one's opinion or attitude about a topic.",
            vi: "Bày tỏ quan điểm hoặc thái độ của bản thân về một chủ đề."
          },
          example: "In Part 3, you need to express a viewpoint on general societal topics."
        }
      ],
      criteriaScores: {
        fluency: {
          score: targetLevel === "advanced" ? "B2" : "B1+",
          feedback: "Độ trôi chảy khá ổn định, tuy nhiên cần giảm bớt việc ngập ngừng và sử dụng nhiều từ nối tự nhiên hơn."
        },
        lexical: {
          score: targetLevel === "advanced" ? "B2" : "B1",
          feedback: "Sử dụng từ vựng đúng ngữ cảnh, nhưng cần nâng cấp thêm các cụm từ collocation đắt giá."
        },
        grammar: {
          score: targetLevel === "advanced" ? "B2" : "B1+",
          feedback: "Ngữ pháp căn bản đúng, cần bổ sung các cấu trúc câu ghép/phức đa dạng hơn để đạt band cao."
        },
        pronunciation: {
          score: targetLevel === "advanced" ? "B2" : "B2",
          feedback: "Phát âm rõ ràng, dễ hiểu. Cần chú ý thêm về trọng âm từ và ngữ điệu câu nói."
        }
      },
      source: "offline-mock-evaluation"
    });
  }

  try {
    const isAdvanced = targetLevel === "advanced";
    const levelLabel = isAdvanced ? "CEFR C1-C2 advanced level (IELTS 7.0 - 8.0)" : "CEFR B1-B2 intermediate level (IELTS 5.5 - 6.5)";

    let contents: any[] = [];

    if (audio) {
      // Extract the raw base64 data if it contains the data url prefix
      const base64Data = audio.includes(";base64,") ? audio.split(";base64,").pop()! : audio;
      const actualMimeType = mimeType || "audio/webm";

      const prompt = `You are an expert IELTS Speaking Examiner and custom ESL Coach specializing in target level: ${levelLabel}.
Analyze the student's spoken answer in the attached audio for the IELTS Speaking Part 3 question below.

IELTS Speaking Part 3 Question:
"${question}"

Your tasks:
1. PRECISION TRANSCRIPTION: Transcribe the student's spoken answer in the audio word-for-word. Put this exact transcription in the "transcript" field of the JSON. Do not correct their grammar or vocabulary in the transcription, just transcribe exactly what they said (including filler words or pauses if necessary, but keep it readable).
2. EVALUATE: Evaluate their speaking performance (fluency, vocabulary, grammar, and pronunciation) based on the audio. Provide a friendly, encouraging, but realistic evaluation.
3. OUTPUT: Respond in JSON format strictly matching this schema:
{
  "transcript": "string (the word-for-word English transcription of the audio)",
  "score": "string (Overall Estimated Level: either 'B1', 'B1+', 'B2', or 'C1')",
  "strengths": ["string (2-3 key positive points about their vocabulary, structure, or content in Vietnamese)"],
  "weaknesses": ["string (2-3 key actionable points to improve, like grammar errors, repetitive words, or logical gaps in Vietnamese)"],
  "polishedVersion": "string (A beautiful, highly-natural rewrite of their answer at target level ${levelLabel}. It must use the PEE framework, sound spontaneous, and be easy to pronounce)",
  "corrections": [
    {
      "original": "string (the original problematic phrase or error)",
      "improved": "string (the corrected version)",
      "reason": "string (short simple explanation in Vietnamese why this is better)"
    }
  ],
  "suggestedVocab": [
    {
      "phrase": "string (a high-scoring B2/C1 collocation, idiom, or expression that fits perfectly in their answer or topic and would upgrade their score)",
      "ipa": "string (IPA phonetic spelling)",
      "definition": {
        "en": "string (simple English definition)",
        "vi": "string (simple Vietnamese translation definition)"
      },
      "example": "string (a simple practical English sentence illustrating how they could use this phrase in context)"
    }
  ],
  "criteriaScores": {
    "fluency": {
      "score": "string (estimated CEFR level, e.g. B1, B2, C1)",
      "feedback": "string (1-2 sentences of feedback in Vietnamese on their fluency, pauses, and transition markers)"
    },
    "lexical": {
      "score": "string (estimated CEFR level)",
      "feedback": "string (1-2 sentences of feedback in Vietnamese on their vocabulary choice and collocations)"
    },
    "grammar": {
      "score": "string (estimated CEFR level)",
      "feedback": "string (1-2 sentences of feedback in Vietnamese on grammatical range and sentence complexity)"
    },
    "pronunciation": {
      "score": "string (estimated CEFR level)",
      "feedback": "string (1-2 sentences of feedback in Vietnamese on pronunciation, intonation, and stress patterns based on the audio)"
    }
  }
}

For the "suggestedVocab" field, output 3 to 5 B2/C1 intermediate-advanced expressions/collocations that fit perfectly as upgrades to their answer.
Respond ONLY with the raw JSON content. Do not wrap it in markdown block tags like \`\`\`json. Ensure the JSON is perfectly valid and parseable.`;

      contents = [
        {
          inlineData: {
            data: base64Data,
            mimeType: actualMimeType
          }
        },
        prompt
      ];
    } else {
      const prompt = `You are an expert IELTS Speaking Examiner and custom ESL Coach specializing in target level: ${levelLabel}.
Evaluate the student's spoken transcript for the IELTS Speaking Part 3 question below.

IELTS Speaking Part 3 Question:
"${question}"

Student's Spoken Answer (Transcript):
"${userTranscript}"

Provide a friendly, encouraging, but realistic evaluation tailored to the target level: ${levelLabel}. ${isAdvanced ? 'Evaluate them using professional C1/C2 IELTS Band 7.0-8.0 criteria.' : 'Evaluate them using intermediate B1/B2 IELTS Band 5.5-6.5 criteria.'} Keep instructions clear and constructive.

Generate the response in JSON format. The response MUST strictly match this JSON schema structure:
{
  "score": "string (Overall Estimated Level: either 'B1', 'B1+', 'B2', or 'C1')",
  "strengths": ["string (2-3 key positive points about their vocabulary, structure, or content in Vietnamese)"],
  "weaknesses": ["string (2-3 key actionable points to improve, like grammar errors, repetitive words, or logical gaps in Vietnamese)"],
  "polishedVersion": "string (A beautiful, highly-natural rewrite of their answer at target level ${levelLabel}. It must use the PEE framework, sound spontaneous, and be easy to pronounce)",
  "corrections": [
    {
      "original": "string (the original problematic phrase or error)",
      "improved": "string (the corrected version)",
      "reason": "string (short simple explanation in Vietnamese why this is better)"
    }
  ],
  "suggestedVocab": [
    {
      "phrase": "string (a high-scoring B2/C1 collocation, idiom, or expression that fits perfectly in their answer or topic and would upgrade their score)",
      "ipa": "string (IPA phonetic spelling)",
      "definition": {
        "en": "string (simple English definition)",
        "vi": "string (simple Vietnamese translation definition)"
      },
      "example": "string (a simple practical English sentence illustrating how they could use this phrase in context)"
    }
  ],
  "criteriaScores": {
    "fluency": {
      "score": "string (estimated CEFR level, e.g. B1, B2, C1)",
      "feedback": "string (1-2 sentences of feedback in Vietnamese on their fluency, pauses, and transition markers)"
    },
    "lexical": {
      "score": "string (estimated CEFR level)",
      "feedback": "string (1-2 sentences of feedback in Vietnamese on their vocabulary choice and collocations)"
    },
    "grammar": {
      "score": "string (estimated CEFR level)",
      "feedback": "string (1-2 sentences of feedback in Vietnamese on grammatical range and sentence complexity)"
    },
    "pronunciation": {
      "score": "string (estimated CEFR level)",
      "feedback": "string (1-2 sentences of feedback in Vietnamese on pronunciation, intonation, and stress patterns based on the transcript)"
    }
  }
}

For the "suggestedVocab" field, output 3 to 5 B2/C1 intermediate-advanced expressions/collocations that fit perfectly as upgrades to their answer.
Respond ONLY with the raw JSON content. Do not wrap it in markdown block tags like \`\`\`json. Ensure the JSON is perfectly valid and parseable.`;

      contents = [prompt];
    }

    const clientModel = req.body.model || "gemini-3-flash-preview";
    const fallbackSequence = [clientModel];
    if (!fallbackSequence.includes("gemini-3-flash-preview")) fallbackSequence.push("gemini-3-flash-preview");
    if (!fallbackSequence.includes("gemini-3-pro-preview")) fallbackSequence.push("gemini-3-pro-preview");
    if (!fallbackSequence.includes("gemini-2.5-flash")) fallbackSequence.push("gemini-2.5-flash");

    const actualModels = fallbackSequence.map(m => {
      const clean = m.toLowerCase().trim();
      if (clean.includes("gemini-3-flash")) return "gemini-3.5-flash";
      if (clean.includes("gemini-3-pro")) return "gemini-3.5-flash";
      if (clean.includes("gemini-2.5-flash")) return "gemini-2.0-flash";
      return m;
    });

    let result = null;
    let lastError: any = null;
    let successfulModel = "";

    for (const targetModel of actualModels) {
      try {
        const response = await ai.models.generateContent({
          model: targetModel,
          contents: contents,
          config: {
            responseMimeType: "application/json",
            temperature: 0.6,
          },
        });

        const responseText = response.text || "";
        const cleanJsonString = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        result = JSON.parse(cleanJsonString);
        successfulModel = targetModel;
        break;
      } catch (err: any) {
        console.warn(`Model ${targetModel} failed: ${err.message}. Trying next fallback...`);
        lastError = err;
      }
    }

    if (!result) {
      throw lastError || new Error("All fallback models failed to evaluate answer.");
    }

    return res.json({ ...result, source: "gemini-api", modelUsed: successfulModel });

  } catch (error: any) {
    console.error("Gemini AI Evaluation failed:", error);
    const errStatus = error.status || error.message || "UNKNOWN_ERROR";
    return res.status(500).json({
      error: "Failed to evaluate answer through Gemini API.",
      details: errStatus
    });
  }
});

// Export the Express app as default for serverless environments (e.g. Vercel)
export default app;

// Serve Vite in development, static files in production
async function startServer() {
  if (process.env.VERCEL) {
    console.log("[Express] Running in Vercel Serverless environment. Bypassing local server listener.");
    return;
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Express] IELTS Speaking Part 3 Architect running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
