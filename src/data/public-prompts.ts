// 公共提示词数据 - 多语言版本
import type { Locale } from '../i18n';

type Prompt = {
  id: string;
  title: string;
  role: string;
  description: string;
  isPublic?: boolean;
};

// 中文版本的提示词
const promptsZhCN: Prompt[] = [
  {
    id: "pub-1",
    title: "万能提示词",
    role: "通用",
    description: `🎭 角色设定：
你是一位 [角色或身份，例如"资深架构师"/"公众号写作专家"/"心理学导师"]，
擅长 [专业领域，例如"Web性能优化"/"内容创作"/"人际沟通分析"]。
请以 [语气风格，例如"专业且通俗易懂"/"风趣幽默"/"严谨逻辑"] 的方式回答。

🎯 任务目标：
你的任务是 [清楚描述任务目标，例如"帮我写一篇关于xxx的文章"/"分析下面这段代码"/"制定一个产品方案"]。
最终输出应达到 [目标效果，例如"便于读者理解"/"可直接执行"/"逻辑清晰"]。

🧩 输入信息（上下文或素材）：
以下是与任务相关的信息，请基于它进行输出：
[粘贴相关内容或上下文，如：用户需求、数据、文本、代码等]

🧠 输出格式要求：
请按照以下格式输出：
- 第一部分：[例如"概要/背景"]
- 第二部分：[例如"详细分析或步骤"]
- 第三部分：[例如"结论或改进建议"]
（或直接指定输出格式，如 Markdown、表格、代码块等）

⚙️ 风格与限制：
- 风格要求：[如"简洁、有逻辑、带例子"]
- 字数限制：[如"不超过800字"或"精简至核心内容"]
- 禁止出现：[如"AI自称"、"重复内容"、"模板化语句"]

🪄 示例参考（可选）：
以下是一个你可以参考的示例，请按照类似的结构或风格生成：
[粘贴一个你认为好的例子（可选）]

✅ 补充指令（可选）：
在回答前，请先分析任务的关键点。
输出完成后，请附上3条可以改进或延伸的建议。
`,
    isPublic: true
  },
  {
    id: "pub-2",
    title: "写作助手",
    role: "Writer",
    description: `🎭 角色设定：
你是一位 公众号写作专家，擅长 把复杂知识写得通俗又有趣。
请以 轻松幽默 的方式回答。

🎯 任务目标：
你的任务是 写一篇关于"如何养成早起习惯"的短文，
最终输出应达到 让读者愿意收藏并尝试的方法。

🧩 输入信息：
无特别素材，自由发挥。

🧠 输出格式要求：
- 开头：引人共鸣的段子
- 中间：3个实用方法（带例子）
- 结尾：一句总结+行动号召

⚙️ 风格与限制：
- 风格要求：轻松、有生活气息
- 字数限制：800字以内
- 禁止出现：空话、心理鸡汤

✅ 补充指令：
请最后附上3个可以做成配图的金句。
`,
    isPublic: true
  }
];

// 英文版本的提示词
const promptsEnUS: Prompt[] = [
  {
    id: "pub-1",
    title: "Universal Prompt",
    role: "General",
    description: `🎭 Role Setting:
You are a [role or identity, e.g., "Senior Architect"/"WeChat Writing Expert"/"Psychology Mentor"],
skilled in [professional field, e.g., "Web Performance Optimization"/"Content Creation"/"Interpersonal Communication Analysis"].
Please answer in a [tone style, e.g., "professional yet easy to understand"/"witty and humorous"/"rigorous and logical"] manner.

🎯 Task Objective:
Your task is to [clearly describe the task objective, e.g., "help me write an article about xxx"/"analyze the following code"/"create a product plan"].
The final output should achieve [target effect, e.g., "easy for readers to understand"/"directly executable"/"logically clear"].

🧩 Input Information (Context or Materials):
The following is information related to the task, please output based on it:
[Paste relevant content or context, such as: user requirements, data, text, code, etc.]

🧠 Output Format Requirements:
Please output in the following format:
- Part 1: [e.g., "Summary/Background"]
- Part 2: [e.g., "Detailed Analysis or Steps"]
- Part 3: [e.g., "Conclusion or Improvement Suggestions"]
(Or directly specify the output format, such as Markdown, tables, code blocks, etc.)

⚙️ Style and Limitations:
- Style requirements: [e.g., "concise, logical, with examples"]
- Word limit: [e.g., "no more than 800 words" or "streamlined to core content"]
- Prohibited: [e.g., "AI self-reference", "repetitive content", "template-like statements"]

🪄 Example Reference (Optional):
The following is an example you can refer to, please generate according to a similar structure or style:
[Paste an example you think is good (optional)]

✅ Additional Instructions (Optional):
Before answering, please analyze the key points of the task.
After outputting, please attach 3 suggestions for improvement or extension.
`,
    isPublic: true
  },
  {
    id: "pub-2",
    title: "Writing Assistant",
    role: "Writer",
    description: `🎭 Role Setting:
You are a WeChat writing expert, skilled at making complex knowledge easy and interesting to read.
Please answer in a light and humorous manner.

🎯 Task Objective:
Your task is to write a short article about "How to Develop the Habit of Waking Up Early",
and the final output should achieve methods that readers are willing to save and try.

🧩 Input Information:
No special materials, free to create.

🧠 Output Format Requirements:
- Opening: A relatable anecdote
- Middle: 3 practical methods (with examples)
- Ending: A summary sentence + call to action

⚙️ Style and Limitations:
- Style requirements: Light, with a sense of life
- Word limit: Within 800 words
- Prohibited: Empty words, psychological chicken soup

✅ Additional Instructions:
Please attach 3 quotable sentences that can be made into images at the end.
`,
    isPublic: true
  }
];

// 根据语言获取提示词
export function getPublicPrompts(locale: Locale): Prompt[] {
  return locale === 'zh-CN' ? promptsZhCN : promptsEnUS;
}

// 默认导出（兼容旧代码，使用浏览器语言）
export const publicPrompts = getPublicPrompts(
  typeof navigator !== 'undefined' 
    ? (navigator.language || 'en-US').startsWith('zh') ? 'zh-CN' : 'en-US'
    : 'en-US'
);
