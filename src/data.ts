import { TopicCategory } from "./types";

export const IELTS_CATEGORIES: TopicCategory[] = [
  {
    id: "technology",
    name: "Technology & Society",
    vietnameseName: "Công nghệ & Xã hội",
    iconName: "Cpu",
    description: "Discuss how smartphones, internet access, and digital tools are transforming human relationships and daily productivity.",
    questions: [
      {
        id: "how-technology-changed-communication",
        text: "How has technology changed the way we communicate with each other?"
      },
      {
        id: "smartphone-dependency",
        text: "Do you think some people are too dependent on smartphones?"
      },
      {
        id: "technology-at-work",
        text: "How has technology affected our working conditions?"
      },
      {
        id: "ai-future-jobs",
        text: "Do you think artificial intelligence will replace human teachers or workers?"
      }
    ]
  },
  {
    id: "education",
    name: "Education & Learning",
    vietnameseName: "Giáo dục & Học tập",
    iconName: "GraduationCap",
    description: "Explore the value of formal university degrees versus practical vocational skills and online independent learning methods.",
    questions: [
      {
        id: "higher-education-success",
        text: "Is higher education necessary for success in life nowadays?"
      },
      {
        id: "online-vs-traditional-learning",
        text: "How does online learning compare with traditional classroom learning?"
      },
      {
        id: "government-education-spending",
        text: "Should governments spend more money on primary education or higher education?"
      },
      {
        id: "school-subjects-practicality",
        text: "What subjects do you think are most important for children to learn at school?"
      }
    ]
  },
  {
    id: "environment",
    name: "Environment & Sustainability",
    vietnameseName: "Môi trường & Bền vững",
    iconName: "Leaf",
    description: "Examine personal green habits, environmental responsibilities, and how communities can address global climate challenges.",
    questions: [
      {
        id: "individual-protection",
        text: "What can individuals do to protect the environment?"
      },
      {
        id: "government-role-climate",
        text: "Should governments introduce laws to punish people who litter?"
      },
      {
        id: "recycling-incentives",
        text: "How can schools encourage children to recycle and save energy?"
      },
      {
        id: "climate-education",
        text: "Do you think children should learn about environmental protection at an early age?"
      }
    ]
  },
  {
    id: "media-news",
    name: "Media & News Consumption",
    vietnameseName: "Truyền thông & Tin tức",
    iconName: "Newspaper",
    description: "Debate the reliability of social media feeds, traditional television journalism, and the speed at which news reaches us.",
    questions: [
      {
        id: "social-media-news",
        text: "Is social media a reliable source of news compared to television?"
      },
      {
        id: "news-consumption-habits",
        text: "How do young people and older people consume news differently?"
      },
      {
        id: "fake-news-impact",
        text: "What are the dangers of false or exaggerated news stories online?"
      },
      {
        id: "influence-of-advertising",
        text: "Do you think advertising has too much influence on people's purchasing habits?"
      }
    ]
  },
  {
    id: "travel-tourism",
    name: "Travel & Culture",
    vietnameseName: "Du lịch & Văn hóa",
    iconName: "Globe",
    description: "Ponder the impacts of mass tourism, cultural exchanges, and why visiting foreign destinations benefits personal growth.",
    questions: [
      {
        id: "tourism-economy-vs-nature",
        text: "Does international tourism do more harm than good to local communities?"
      },
      {
        id: "reasons-to-travel",
        text: "Why do some people prefer to travel to remote, less-known destinations?"
      },
      {
        id: "preserving-heritage",
        text: "How can historic buildings and cultural sites be preserved from tourist damage?"
      }
    ]
  },
  {
    id: "health-lifestyle",
    name: "Health & Well-being",
    vietnameseName: "Sức khỏe & Lối sống",
    iconName: "Heart",
    description: "Investigate fast food consumption, mental stress levels in workplaces, and the government's role in promoting sports.",
    questions: [
      {
        id: "healthy-eating-barriers",
        text: "Why is it often difficult for busy people to maintain a healthy diet?"
      },
      {
        id: "government-role-sports",
        text: "Should public parks and sports facilities be free for everyone?"
      },
      {
        id: "fast-food-regulation",
        text: "What measures can be taken to reduce fast food consumption among teenagers?"
      }
    ]
  }
];
