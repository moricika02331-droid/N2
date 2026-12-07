import { AvroRule, KeyboardModeType } from '../types/keyboard';
import { transliterateAvroWord } from './avroEngine';

export interface WordSuggestion {
  word: string;
  lang: 'bn' | 'en';
  reason?: 'prefix' | 'skeleton' | 'avro' | 'next';
}

const ENGLISH_WORDS: string[] = [
  'about', 'above', 'accept', 'account', 'across', 'action', 'active', 'actually', 'address', 'advance',
  'advice', 'after', 'afternoon', 'again', 'against', 'agree', 'almost', 'alone', 'already', 'always',
  'amazing', 'among', 'amount', 'animal', 'another', 'answer', 'anyone', 'anything', 'anyway', 'appear',
  'apple', 'apply', 'around', 'arrive', 'article', 'artist', 'ask', 'attack', 'attempt', 'attention',
  'awesome', 'back', 'balance', 'bangladesh', 'beautiful', 'because', 'become', 'before', 'begin', 'behind',
  'believe', 'benefit', 'best', 'better', 'between', 'beyond', 'birthday', 'black', 'blessing', 'board',
  'book', 'both', 'bottle', 'branch', 'break', 'bridge', 'bright', 'brilliant', 'bring', 'brother',
  'budget', 'build', 'building', 'business', 'button', 'calendar', 'call', 'camera', 'cannot', 'capital',
  'careful', 'carry', 'category', 'cause', 'center', 'certain', 'challenge', 'chance', 'change', 'channel',
  'chapter', 'character', 'charge', 'check', 'child', 'children', 'choice', 'choose', 'circle', 'city',
  'class', 'clean', 'clear', 'clearly', 'climate', 'close', 'coffee', 'collect', 'college', 'color',
  'combine', 'come', 'comfort', 'comfortable', 'command', 'comment', 'common', 'community', 'company', 'compare',
  'complete', 'completely', 'computer', 'concept', 'concern', 'condition', 'confirm', 'connect', 'consider', 'contact',
  'contain', 'content', 'continue', 'control', 'conversation', 'cookie', 'correct', 'could', 'country', 'couple',
  'course', 'cover', 'create', 'creative', 'credit', 'culture', 'current', 'custom', 'customer', 'daily',
  'dance', 'danger', 'dark', 'dashboard', 'database', 'daughter', 'decide', 'decision', 'default', 'definitely',
  'degree', 'delete', 'deliver', 'demand', 'depend', 'describe', 'design', 'desire', 'detail', 'develop',
  'device', 'dhaka', 'dictionary', 'difference', 'different', 'difficult', 'digital', 'dinner', 'direct', 'direction',
  'discover', 'discuss', 'display', 'distance', 'doctor', 'document', 'dollar', 'domain', 'double', 'download',
  'dream', 'drive', 'during', 'early', 'earth', 'easily', 'economic', 'edition', 'education', 'effect',
  'effort', 'either', 'electric', 'element', 'email', 'emotion', 'enable', 'energy', 'engine', 'engineer',
  'english', 'enjoy', 'enough', 'enter', 'entire', 'environment', 'equal', 'escape', 'especially', 'essential',
  'evening', 'event', 'eventually', 'ever', 'every', 'everybody', 'everyone', 'everything', 'everywhere', 'exact',
  'exactly', 'example', 'excellent', 'except', 'excited', 'exciting', 'exercise', 'exist', 'expect', 'experience',
  'explain', 'explore', 'export', 'express', 'extend', 'extra', 'fabulous', 'fabric', 'fable', 'facebook',
  'factor', 'factory', 'failed', 'family', 'famous', 'fantastic', 'fashion', 'father', 'favorite', 'feature',
  'feedback', 'feeling', 'festival', 'field', 'figure', 'filter', 'final', 'finally', 'finance', 'finding',
  'finger', 'finish', 'first', 'flight', 'flower', 'focus', 'follow', 'following', 'food', 'football',
  'forever', 'forget', 'forgive', 'forgotten', 'format', 'forward', 'found', 'freedom', 'fresh', 'friend',
  'friendly', 'friendship', 'front', 'fruit', 'function', 'funny', 'future', 'gallery', 'garden', 'gather',
  'general', 'generate', 'genius', 'gentle', 'genuine', 'gesture', 'getting', 'gift', 'github', 'global',
  'golden', 'good', 'goodbye', 'google', 'government', 'grace', 'grade', 'grammar', 'grand', 'grateful',
  'great', 'green', 'greeting', 'ground', 'group', 'growth', 'guarantee', 'guard', 'guess', 'guest',
  'guide', 'habit', 'hand', 'handle', 'happen', 'happiness', 'happy', 'hardware', 'harmony', 'health',
  'healthy', 'heart', 'heaven', 'heavy', 'hello', 'helpful', 'herself', 'hidden', 'higher', 'highlight',
  'history', 'hobby', 'holiday', 'home', 'honest', 'honor', 'hope', 'hopefully', 'horizon', 'hospital',
  'hotel', 'hour', 'house', 'however', 'human', 'humble', 'hundred', 'hungry', 'husband', 'idea',
  'ideal', 'identify', 'image', 'imagine', 'immediate', 'immediately', 'impact', 'implement', 'important', 'impossible',
  'improve', 'include', 'including', 'income', 'increase', 'incredible', 'indeed', 'index', 'individual', 'industry',
  'infinite', 'influence', 'inform', 'information', 'initial', 'input', 'inside', 'inspire', 'install', 'instant',
  'instead', 'instruct', 'instrument', 'interest', 'interesting', 'interface', 'internet', 'interview', 'into', 'introduce',
  'invite', 'island', 'issue', 'itself', 'jacket', 'journey', 'joyful', 'judge', 'justice', 'keyboard',
  'kindness', 'kitchen', 'knowledge', 'known', 'label', 'language', 'large', 'later', 'latest', 'laugh',
  'launch', 'layer', 'leader', 'learn', 'learning', 'least', 'leave', 'lesson', 'letter', 'level',
  'library', 'license', 'light', 'likely', 'limit', 'listen', 'little', 'living', 'local', 'location',
  'logical', 'lonely', 'longer', 'looking', 'lovely', 'lucky', 'lunch', 'machine', 'magic', 'magical',
  'mainly', 'maintain', 'major', 'manage', 'management', 'manager', 'manner', 'many', 'market', 'marvelous',
  'master', 'match', 'material', 'matter', 'maximum', 'maybe', 'meaning', 'measure', 'media', 'medical',
  'meeting', 'member', 'memory', 'mention', 'message', 'method', 'middle', 'midnight', 'might', 'million',
  'minimum', 'minute', 'miracle', 'mirror', 'mission', 'mistake', 'mobile', 'model', 'modern', 'moment',
  'money', 'month', 'morning', 'mother', 'motion', 'mountain', 'mouth', 'movement', 'movie', 'multiple',
  'music', 'myself', 'mystery', 'name', 'nation', 'national', 'natural', 'nature', 'nearby', 'nearly',
  'necessary', 'needed', 'negative', 'neighbor', 'neither', 'nervous', 'network', 'never', 'newest', 'newspaper',
  'next', 'nice', 'night', 'nobody', 'normal', 'north', 'nothing', 'notice', 'number', 'object',
  'observe', 'obtain', 'obvious', 'obviously', 'occasion', 'occur', 'ocean', 'offer', 'office', 'official',
  'often', 'okay', 'online', 'only', 'open', 'operate', 'opinion', 'opportunity', 'option', 'orange',
  'order', 'ordinary', 'organize', 'original', 'other', 'otherwise', 'outside', 'overall', 'overcome', 'owner',
  'package', 'page', 'painting', 'paper', 'parent', 'parents', 'park', 'part', 'particular', 'particularly',
  'partner', 'party', 'passion', 'password', 'patient', 'pattern', 'peace', 'peaceful', 'people', 'percent',
  'perfect', 'perfectly', 'perform', 'perhaps', 'period', 'permission', 'person', 'personal', 'personality', 'phone',
  'photo', 'phrase', 'physical', 'picture', 'piece', 'place', 'plain', 'planet', 'planning', 'plant',
  'platform', 'player', 'pleasant', 'please', 'pleasure', 'plenty', 'pocket', 'poem', 'poet', 'point',
  'police', 'policy', 'polite', 'popular', 'position', 'positive', 'possible', 'possibly', 'post', 'potential',
  'power', 'powerful', 'practice', 'praise', 'prayer', 'precious', 'predict', 'prefer', 'prepare', 'present',
  'preserve', 'president', 'pressure', 'pretty', 'prevent', 'previous', 'price', 'primary', 'prime', 'principal',
  'principle', 'print', 'priority', 'private', 'probably', 'problem', 'process', 'produce', 'product', 'profession',
  'profile', 'program', 'progress', 'project', 'promise', 'promote', 'proper', 'properly', 'property', 'protect',
  'proud', 'prove', 'provide', 'public', 'publish', 'purpose', 'push', 'quality', 'quarter', 'question',
  'quick', 'quickly', 'quiet', 'quite', 'radio', 'rainbow', 'raise', 'random', 'range', 'rapid',
  'rather', 'reach', 'react', 'reader', 'ready', 'real', 'realize', 'really', 'reason', 'reasonable',
  'receive', 'recent', 'recently', 'recognize', 'recommend', 'record', 'recover', 'reduce', 'refer', 'reflect',
  'refresh', 'regard', 'region', 'regular', 'relate', 'relation', 'relative', 'relax', 'release', 'relevant',
  'reliable', 'relief', 'religion', 'remain', 'remember', 'remind', 'remote', 'remove', 'repair', 'repeat',
  'replace', 'reply', 'report', 'represent', 'request', 'require', 'research', 'reserve', 'resolve', 'resource',
  'respect', 'respond', 'response', 'responsible', 'rest', 'restaurant', 'result', 'return', 'reveal', 'review',
  'reward', 'rhythm', 'right', 'river', 'road', 'robot', 'room', 'rough', 'round', 'route',
  'routine', 'royal', 'rule', 'running', 'safe', 'safety', 'salary', 'sample', 'satisfy', 'satisfied',
  'save', 'saving', 'scale', 'scene', 'schedule', 'school', 'science', 'scientific', 'screen', 'search',
  'season', 'second', 'secret', 'section', 'secure', 'security', 'select', 'selection', 'self', 'send',
  'senior', 'sense', 'sensitive', 'sentence', 'separate', 'series', 'serious', 'seriously', 'serve', 'service',
  'session', 'setting', 'settle', 'several', 'shadow', 'shake', 'shall', 'shape', 'share', 'sharp',
  'sheet', 'shelter', 'shine', 'shirt', 'shock', 'shoot', 'short', 'shortly', 'should', 'shoulder',
  'shout', 'show', 'shower', 'shut', 'sick', 'side', 'sight', 'signal', 'signature', 'silent',
  'silver', 'similar', 'simple', 'simply', 'since', 'sincere', 'sing', 'single', 'sister', 'situation',
  'size', 'skill', 'sleep', 'slightly', 'slowly', 'small', 'smart', 'smile', 'smooth', 'snow',
  'social', 'society', 'software', 'solid', 'solution', 'solve', 'some', 'somebody', 'somehow', 'someone',
  'something', 'sometimes', 'somewhat', 'somewhere', 'song', 'soon', 'sorry', 'sound', 'source', 'south',
  'space', 'speak', 'speaker', 'special', 'specific', 'speech', 'speed', 'spend', 'spirit', 'splendid',
  'sport', 'spread', 'spring', 'square', 'stable', 'staff', 'stage', 'stand', 'standard', 'star',
  'start', 'state', 'statement', 'station', 'status', 'stay', 'steady', 'step', 'still', 'stock',
  'stomach', 'stone', 'stop', 'storage', 'store', 'storm', 'story', 'straight', 'strange', 'stranger',
  'strategy', 'stream', 'street', 'strength', 'stress', 'stretch', 'strict', 'strike', 'string', 'strong',
  'structure', 'struggle', 'student', 'studio', 'study', 'stuff', 'stupid', 'style', 'subject', 'submit',
  'succeed', 'success', 'successful', 'such', 'sudden', 'suddenly', 'suffer', 'sufficient', 'sugar', 'suggest',
  'suggestion', 'suitable', 'summer', 'summit', 'sunlight', 'sunrise', 'sunset', 'super', 'supply', 'support',
  'suppose', 'sure', 'surely', 'surface', 'surprise', 'surround', 'survey', 'survive', 'sweet', 'swim',
  'switch', 'symbol', 'system', 'table', 'tablet', 'tackle', 'talent', 'talk', 'tall', 'target',
  'task', 'taste', 'teach', 'teacher', 'team', 'technical', 'technique', 'technology', 'telephone', 'television',
  'tell', 'temperature', 'temple', 'temporary', 'tend', 'tennis', 'term', 'terrible', 'test', 'text',
  'thank', 'thankful', 'thanks', 'that', 'theater', 'their', 'them', 'theme', 'themselves', 'then',
  'theory', 'there', 'therefore', 'these', 'they', 'thick', 'thin', 'thing', 'think', 'thinking',
  'third', 'thirsty', 'this', 'those', 'though', 'thought', 'thousand', 'thread', 'threat', 'three',
  'thrilled', 'throat', 'through', 'throughout', 'throw', 'thumb', 'thunder', 'thus', 'ticket', 'tight',
  'time', 'tiny', 'tired', 'title', 'today', 'together', 'tomorrow', 'tone', 'tonight', 'tool',
  'topic', 'total', 'totally', 'touch', 'tough', 'tour', 'toward', 'towards', 'tower', 'town',
  'track', 'trade', 'tradition', 'traditional', 'traffic', 'train', 'training', 'transfer', 'transform', 'translate',
  'transport', 'travel', 'treasure', 'treat', 'tree', 'trend', 'trial', 'trick', 'trip', 'trouble',
  'true', 'truly', 'trust', 'truth', 'trying', 'turn', 'twice', 'type', 'typical', 'ultimate',
  'unable', 'uncle', 'under', 'understand', 'understanding', 'unique', 'unit', 'unite', 'universe', 'university',
  'unknown', 'unless', 'unlike', 'unlikely', 'until', 'unusual', 'update', 'upgrade', 'upload', 'upon',
  'upper', 'upset', 'urban', 'urgent', 'useful', 'user', 'usual', 'usually', 'utility', 'vacation',
  'valid', 'valley', 'valuable', 'value', 'variety', 'various', 'vast', 'vegetable', 'vehicle', 'version',
  'very', 'victory', 'video', 'view', 'village', 'virtual', 'virtue', 'visible', 'vision', 'visit',
  'visitor', 'visual', 'vital', 'voice', 'volume', 'volunteer', 'vote', 'wait', 'wake', 'walk',
  'wall', 'wander', 'want', 'warm', 'warn', 'warning', 'wash', 'waste', 'watch', 'water',
  'wave', 'wealth', 'weapon', 'wear', 'weather', 'website', 'wedding', 'weekend', 'weekly', 'weight',
  'welcome', 'welfare', 'well', 'west', 'western', 'whatever', 'wheel', 'whenever', 'where', 'whereas',
  'wherever', 'whether', 'which', 'while', 'whisper', 'white', 'whole', 'whom', 'whose', 'wide',
  'widely', 'wife', 'wild', 'will', 'willing', 'window', 'winner', 'winter', 'wire', 'wisdom',
  'wise', 'wish', 'with', 'within', 'without', 'witness', 'woman', 'women', 'wonder', 'wonderful',
  'wood', 'wooden', 'word', 'work', 'worker', 'working', 'world', 'worry', 'worse', 'worst',
  'worth', 'would', 'wound', 'wrap', 'write', 'writer', 'writing', 'wrong', 'yard', 'yeah',
  'year', 'yellow', 'yesterday', 'young', 'your', 'yours', 'yourself', 'youth', 'zero', 'zone',
];

const BANGLA_WORDS: string[] = [
  'আমি', 'আমরা', 'আমার', 'আমাদের', 'আমাকে', 'আপনি', 'আপনার', 'আপনাকে', 'আপনারা', 'তুমি', 'তোমার', 'তোমাকে', 'তোমরা',
  'সে', 'তার', 'তাকে', 'তারা', 'তাদের', 'তিনি', 'তাঁর', 'এটা', 'এটি', 'এই', 'সেই', 'ওই', 'কি', 'কী', 'কে', 'কার',
  'কেন', 'কখন', 'কোথায়', 'কিভাবে', 'কত', 'কোন', 'কোনো', 'কিছু', 'সব', 'সবাই', 'সবকিছু', 'সকল', 'অনেক', 'কম',
  'বেশি', 'খুব', 'ভালো', 'ভাল', 'ভালোবাসা', 'ভালোবাসি', 'ভালোবাসে', 'সুন্দর', 'চমৎকার', 'অসাধারণ', 'দারুণ', 'প্রিয়',
  'বাংলা', 'বাংলাদেশ', 'বাঙালি', 'ভাষা', 'মা', 'বাবা', 'ভাই', 'বোন', 'বন্ধু', 'পরিবার', 'বাড়ি', 'ঘর', 'গ্রাম', 'শহর',
  'ঢাকা', 'চট্টগ্রাম', 'সিলেট', 'রাজশাহী', 'খুলনা', 'বরিশাল', 'রংপুর', 'ময়মনসিংহ', 'কুমিল্লা',
  'আসসালামু', 'আলাইকুম', 'ওয়ালাইকুম', 'সালাম', 'ধন্যবাদ', 'স্বাগতম', 'বিদায়', 'শুভ', 'সকাল', 'দুপুর', 'বিকাল', 'সন্ধ্যা', 'রাত', 'রাত্রি',
  'কেমন', 'আছেন', 'আছো', 'আছি', 'আছে', 'নেই', 'হ্যাঁ', 'না', 'ঠিক', 'ভুল', 'সত্য', 'মিথ্যা', 'সময়', 'আজ', 'আজকে',
  'কাল', 'আগামীকাল', 'গতকাল', 'এখন', 'তখন', 'সবসময়', 'কখনো', 'আবার', 'পরে', 'আগে', 'সাথে', 'জন্য', 'থেকে', 'পর্যন্ত',
  'কাজ', 'করছি', 'করবো', 'করতে', 'করেছি', 'করে', 'করুন', 'করি', 'হবে', 'হয়েছে', 'হচ্ছে', 'হয়', 'হলো', 'যাচ্ছি', 'যাবো',
  'আসছি', 'আসবো', 'বলছি', 'বলবো', 'দেখছি', 'দেখবো', 'শুনছি', 'জানি', 'জানতে', 'চাই', 'পারি', 'পারবো', 'দরকার', 'প্রয়োজন',
  'অবশ্যই', 'নিশ্চয়ই', 'সম্ভবত', 'হয়তো', 'দয়া', 'ক্ষমা', 'দুঃখিত', 'চিন্তা', 'ভাবনা', 'স্বপ্ন', 'আশা', 'বিশ্বাস', 'জীবন',
  'হৃদয়', 'মন', 'মনে', 'চোখ', 'হাত', 'মাথা', 'মুখ', 'হাসি', 'কান্না', 'সুখ', 'দুঃখ', 'শান্তি', 'আনন্দ', 'খুশি',
  'আকাশ', 'বাতাস', 'নদী', 'সাগর', 'পাহাড়', 'বৃষ্টি', 'রোদ', 'চাঁদ', 'তারা', 'সূর্য', 'ফুল', 'পাখি', 'গাছ', 'পাতা',
  'গান', 'কবিতা', 'গল্প', 'বই', 'খাতা', 'কলম', 'পড়াশোনা', 'স্কুল', 'কলেজ', 'বিশ্ববিদ্যালয়', 'শিক্ষক', 'ছাত্র', 'পরীক্ষা',
  'চাকরি', 'ব্যবসা', 'টাকা', 'পয়সা', 'বাজার', 'দোকান', 'খাবার', 'পানি', 'ভাত', 'চা', 'কফি', 'ফল', 'মিষ্টি',
  'মোবাইল', 'ফোন', 'কম্পিউটার', 'ল্যাপটপ', 'ইন্টারনেট', 'ওয়েবসাইট', 'সফটওয়্যার', 'অ্যাপ', 'কিবোর্ড', 'টাইপিং', 'বার্তা', 'ইমেইল',
  'ছবি', 'ভিডিও', 'অডিও', 'ফাইল', 'ডাউনলোড', 'আপলোড', 'সেটিংস', 'রঙ', 'ফন্ট', 'সাউন্ড', 'ভয়েস',
  'আলহামদুলিল্লাহ', 'ইনশাআল্লাহ', 'মাশাআল্লাহ', 'সুবহানাল্লাহ', 'জন্মদিন', 'শুভেচ্ছা', 'অভিনন্দন', 'সাফল্য', 'চেষ্টা', 'পরিশ্রম',
  'সাহায্য', 'সহযোগিতা', 'সমস্যা', 'সমাধান', 'উত্তর', 'প্রশ্ন', 'নতুন', 'পুরাতন', 'বড়', 'ছোট', 'লম্বা', 'সহজ', 'কঠিন',
  'স্বাধীনতা', 'একুশে', 'ফেব্রুয়ারি', 'বিজয়', 'বৈশাখ', 'সোনালী', 'সোনার', 'মাতৃভাষা', 'বর্ণমালা', 'যুক্তাক্ষর',
];

const BANGLA_NEXT_WORD: Record<string, string[]> = {
  'আমার': ['সোনার', 'নাম', 'বাড়ি', 'বন্ধু', 'মা', 'প্রিয়'],
  'আমি': ['ভালো', 'এখন', 'বাংলা', 'কাজ', 'তোমায়'],
  'আপনি': ['কেমন', 'কোথায়', 'কি', 'ভালো'],
  'কেমন': ['আছেন?', 'আছো?', 'লাগছে?'],
  'আসসালামু': ['আলাইকুম'],
  'ওয়ালাইকুম': ['সালাম'],
  'শুভ': ['সকাল', 'সন্ধ্যা', 'রাত্রি', 'জন্মদিন', 'নববর্ষ'],
  'বাংলাদেশ': ['আমার', 'সুন্দর', 'একটি'],
  'ভালো': ['আছি', 'আছেন', 'লাগছে', 'থেকো'],
  'ধন্যবাদ': ['আপনাকে', 'ভাই', 'বন্ধু'],
  'তোমায়': ['ভালোবাসি'],
  'সোনার': ['বাংলা'],
};

const ENGLISH_NEXT_WORD: Record<string, string[]> = {
  good: ['morning', 'night', 'afternoon', 'evening', 'job'],
  thank: ['you', 'goodness'],
  thanks: ['a lot', 'for', 'everyone'],
  how: ['are', 'much', 'about', 'long'],
  are: ['you', 'we', 'they'],
  see: ['you', 'soon', 'tomorrow'],
  have: ['a', 'great', 'nice'],
  fabulous: ['work', 'idea', 'day'],
  bangla: ['keyboard', 'language', 'typing'],
};

// Avro-style phonetic quick skeleton helper for Bangla words when user types Latin in Avro mode
const LATIN_TO_BN_EXTRAS: Record<string, string[]> = {
  bhl: ['ভালো', 'ভালোবাসা', 'ভালোবাসি'],
  bhlbs: ['ভালোবাসা', 'ভালোবাসি'],
  bngl: ['বাংলা', 'বাংলাদেশ'],
  bngldsh: ['বাংলাদেশ'],
  kmn: ['কেমন'],
  dhnybd: ['ধন্যবাদ'],
  amr: ['আমার', 'আমরা'],
  apnr: ['আপনার'],
  apn: ['আপনি'],
  sndr: ['সুন্দর'],
  shbh: ['শুভ'],
  skl: ['সকাল', 'সকল'],
  slm: ['সালাম'],
  alhm: ['আলহামদুলিল্লাহ'],
  insh: ['ইনশাআল্লাহ'],
  kbrd: ['কিবোর্ড'],
  brnml: ['বর্ণমালা'],
};

const ENGLISH_VOWEL_RE = /[aeiou]/g;
const BANGLA_DIACRITIC_RE = /[\u09BE-\u09CC\u09CD\u09D7\u0981-\u0983]/g;

function stripEnglishVowels(word: string): string {
  return word.toLowerCase().replace(ENGLISH_VOWEL_RE, '');
}

function keepFirstStripEnglishVowels(word: string): string {
  if (!word) return '';
  return word[0].toLowerCase() + word.slice(1).toLowerCase().replace(ENGLISH_VOWEL_RE, '');
}

function stripBanglaDiacritics(word: string): string {
  return word.replace(BANGLA_DIACRITIC_RE, '');
}

function isOrderedSubsequence(needle: string, haystack: string): boolean {
  let ni = 0;
  for (let hi = 0; hi < haystack.length && ni < needle.length; hi++) {
    if (needle[ni] === haystack[hi]) ni++;
  }
  return ni === needle.length;
}

function applyCaseTemplate(template: string, suggestion: string): string {
  if (!template) return suggestion;
  if (template.length > 1 && template === template.toUpperCase()) {
    return suggestion.toUpperCase();
  }
  if (template[0] === template[0].toUpperCase() && template[0] !== template[0].toLowerCase()) {
    return suggestion[0].toUpperCase() + suggestion.slice(1);
  }
  return suggestion;
}

export function getEnglishSuggestions(
  query: string,
  prevWord: string,
  customWords: string[],
  vowelLessEnabled = true
): WordSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    const nexts = ENGLISH_NEXT_WORD[prevWord.toLowerCase()] || [];
    return nexts.map((w) => ({ word: w, lang: 'en', reason: 'next' }));
  }

  const allWords = Array.from(new Set([...customWords, ...ENGLISH_WORDS]));
  const scored: { word: string; score: number; reason: 'prefix' | 'skeleton' }[] = [];

  for (const w of allWords) {
    const lw = w.toLowerCase();
    if (lw === q) {
      scored.push({ word: applyCaseTemplate(query, w), score: 1200, reason: 'prefix' });
      continue;
    }
    if (lw.startsWith(q)) {
      scored.push({
        word: applyCaseTemplate(query, w),
        score: 950 - Math.min(80, lw.length - q.length),
        reason: 'prefix',
      });
      continue;
    }

    if (vowelLessEnabled && q.length >= 2) {
      const skel = stripEnglishVowels(lw);
      const skelKeepFirst = keepFirstStripEnglishVowels(lw);
      if (skel === q || skelKeepFirst === q) {
        const firstBonus = lw[0] === q[0] ? 120 : 0;
        scored.push({
          word: applyCaseTemplate(query, w),
          score: 980 + firstBonus - (lw.length - q.length),
          reason: 'skeleton',
        });
        continue;
      }
      if (skel.startsWith(q) || skelKeepFirst.startsWith(q)) {
        const firstBonus = lw[0] === q[0] ? 80 : 0;
        scored.push({
          word: applyCaseTemplate(query, w),
          score: 760 + firstBonus - (lw.length - q.length),
          reason: 'skeleton',
        });
        continue;
      }
      // Ordered subsequence with matching first character (handles partial vowel-less typing like fbls, fblus, btfl, kbrd)
      if (q.length >= 3 && lw[0] === q[0] && isOrderedSubsequence(q, lw)) {
        scored.push({
          word: applyCaseTemplate(query, w),
          score: 620 - (lw.length - q.length) * 3,
          reason: 'skeleton',
        });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const out: WordSuggestion[] = [];
  for (const item of scored) {
    const key = item.word.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push({ word: item.word, lang: 'en', reason: item.reason });
      if (out.length >= 6) break;
    }
  }
  return out;
}

export function getBanglaSuggestions(
  query: string,
  prevWord: string,
  customWords: string[]
): WordSuggestion[] {
  const q = query.trim();
  if (!q) {
    const nexts = BANGLA_NEXT_WORD[prevWord.trim()] || [];
    return nexts.map((w) => ({ word: w, lang: 'bn', reason: 'next' }));
  }

  const allWords = Array.from(new Set([...customWords, ...BANGLA_WORDS]));
  const qSkel = stripBanglaDiacritics(q);
  const scored: { word: string; score: number; reason: 'prefix' | 'skeleton' }[] = [];

  for (const w of allWords) {
    if (w === q) {
      scored.push({ word: w, score: 1200, reason: 'prefix' });
      continue;
    }
    if (w.startsWith(q)) {
      scored.push({
        word: w,
        score: 950 - Math.min(80, w.length - q.length),
        reason: 'prefix',
      });
      continue;
    }
    const wSkel = stripBanglaDiacritics(w);
    if (qSkel.length >= 2 && wSkel.startsWith(qSkel)) {
      scored.push({
        word: w,
        score: 820 - (w.length - q.length),
        reason: 'skeleton',
      });
      continue;
    }
    if (qSkel.length >= 2 && wSkel[0] === qSkel[0] && isOrderedSubsequence(qSkel, wSkel)) {
      scored.push({
        word: w,
        score: 680 - (w.length - q.length) * 2,
        reason: 'skeleton',
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 6).map((s) => ({ word: s.word, lang: 'bn', reason: s.reason }));
}

export function getSmartSuggestions(params: {
  mode: KeyboardModeType;
  textBeforeCursor: string;
  avroBuffer: string;
  avroRules: AvroRule[];
  customBanglaWords: string[];
  customEnglishWords: string[];
  vowelLessEnglish: boolean;
}): { suggestions: WordSuggestion[]; activeToken: string; isAvroToken: boolean } {
  const {
    mode,
    textBeforeCursor,
    avroBuffer,
    avroRules,
    customBanglaWords,
    customEnglishWords,
    vowelLessEnglish,
  } = params;

  // Determine previous word for next-word prediction
  const trimmedBefore = textBeforeCursor.trimEnd();
  const prevWordMatch = trimmedBefore.match(/([^\s]+)$/);
  const prevWord = prevWordMatch ? prevWordMatch[1] : '';

  if (mode === 'avro_phonetic' && avroBuffer.length > 0) {
    const transliterated = transliterateAvroWord(avroBuffer, avroRules);
    const bnFromTranslit = getBanglaSuggestions(transliterated, prevWord, customBanglaWords);
    const bnFromLatinHint = (LATIN_TO_BN_EXTRAS[avroBuffer.toLowerCase()] || []).map((w) => ({
      word: w,
      lang: 'bn' as const,
      reason: 'avro' as const,
    }));
    const enSuggestions = getEnglishSuggestions(
      avroBuffer,
      prevWord,
      customEnglishWords,
      vowelLessEnglish
    );

    const merged: WordSuggestion[] = [];
    const seen = new Set<string>();
    for (const item of [
      { word: transliterated, lang: 'bn' as const, reason: 'avro' as const },
      ...bnFromLatinHint,
      ...bnFromTranslit,
      ...enSuggestions.slice(0, 2),
    ]) {
      if (item.word && !seen.has(item.word)) {
        seen.add(item.word);
        merged.push(item);
        if (merged.length >= 6) break;
      }
    }
    return { suggestions: merged, activeToken: avroBuffer, isAvroToken: true };
  }

  // Extract trailing word token before cursor
  const tokenMatch = textBeforeCursor.match(/([A-Za-z]+|[\u0980-\u09FF]+)$/);
  const activeToken = tokenMatch ? tokenMatch[1] : '';

  if (!activeToken) {
    // Next word predictions based on mode or previous word language
    const prevIsBangla = /[\u0980-\u09FF]/.test(prevWord);
    if (prevIsBangla || mode === 'custom_bangla' || mode === 'avro_phonetic') {
      const bnNext = getBanglaSuggestions('', prevWord, customBanglaWords);
      if (bnNext.length > 0) {
        return { suggestions: bnNext, activeToken: '', isAvroToken: false };
      }
    }
    const enNext = getEnglishSuggestions('', prevWord, customEnglishWords, vowelLessEnglish);
    return { suggestions: enNext, activeToken: '', isAvroToken: false };
  }

  const isLatin = /^[A-Za-z]+$/.test(activeToken);
  if (isLatin) {
    const enList = getEnglishSuggestions(
      activeToken,
      prevWord,
      customEnglishWords,
      vowelLessEnglish
    );
    return { suggestions: enList, activeToken, isAvroToken: false };
  }

  const bnList = getBanglaSuggestions(activeToken, prevWord, customBanglaWords);
  return { suggestions: bnList, activeToken, isAvroToken: false };
}
