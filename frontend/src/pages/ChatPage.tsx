import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2, Calendar, Link as LinkIcon, Plus, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import api from '@/services/api';
import type { Task } from '@/store/useTaskStore';
import { useTaskStore } from '@/store/useTaskStore';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'sonner';

interface Message {
  role: 'user' | 'agent';
  content: string;
  taskData?: Task;
  quote?: string;
  isLoading?: boolean;
}

const suggestions = [
  "Add a client meeting tomorrow at 10 AM",
  "Schedule gym today at 6 PM",
  "Remind me to buy groceries on Saturday at 11:00",
  "Doctor appointment next Monday at 9:00 AM",
];

const getMotivationalQuote = (taskType: string) => {
  const quotes: Record<string, string[]> = {
    work: ["Focus on being productive instead of busy.", "Success is the sum of small efforts, repeated day in and day out.", "Don't stop until you're proud.", "The secret of getting ahead is getting started."],
    study: ["Study now, be proud later.", "The capacity to learn is a gift; the ability to learn is a skill.", "Dreams don't work unless you do.", "Focus is more important than intelligence."],
    health: ["Take care of your body. It's the only place you have to live.", "Fitness is not about being better than someone else. It's about being better than you used to be.", "Small daily improvements are the key.", "Energy flows where attention goes."],
    personal: ["Do something today that your future self will thank you for.", "Invest in yourself; it pays the best interest.", "Make time for what matters.", "Rest is just as important as work."],
    side_hustle: ["The hustle brings the dollar. The experience brings the knowledge.", "Dream big. Start small. Act now.", "Your only limit is you.", "Build your own dreams, or someone else will hire you to build theirs."],
  };
  const categoryQuotes = quotes[taskType] || ["You can do it! One step at a time.", "Believe you can and you're halfway there.", "Everything you need is already inside you."];
  return categoryQuotes[Math.floor(Math.random() * categoryQuotes.length)];
};

const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'agent', content: "Hello! I'm your productivity assistant. Tell me what's on your mind, and let's get it scheduled." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const addTask = useTaskStore((state) => state.addTask);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const { user } = useAuthStore();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const thinkingMessage: Message = { role: 'agent', content: 'Thinking...', isLoading: true };
    setMessages(prev => [...prev, thinkingMessage]);

    try {
      const response = await api.post('/process-task', {
        message: text,
        user_id: user?.id || null
      });
      const data = response.data;

      setMessages(prev => prev.slice(0, -1)); // Remove thinking message

      if (data.error) {
        toast.error(data.note || "Failed to process task");
        setMessages(prev => [...prev, { role: 'agent', content: `Sorry, I encountered an error: ${data.error}` }]);
        return;
      }

      // Cleanup ai_provider from note to remove branding completely
      let cleanNote = data.note || "";
      if (cleanNote.includes("AI Provider:")) {
         cleanNote = cleanNote.split("|").slice(1).join("|").trim();
      }

      const agentResponse: Message = {
        role: 'agent',
        content: `I've successfully scheduled that!`,
        taskData: data.extracted_task,
        quote: getMotivationalQuote(data.extracted_task.task_type)
      };
      
      // Inject final data from backend response
      if (agentResponse.taskData) {
        agentResponse.taskData.final_time = data.final_time_12hr;
        agentResponse.taskData.note = cleanNote;
        agentResponse.taskData.event_link = data.event_link;
        agentResponse.taskData.event_id = data.event_id;
        addTask(agentResponse.taskData);
        // Refresh from backend so Calendar and Dashboard also update
        if (user?.id) fetchTasks(user.id);
      }

      setMessages(prev => [...prev, agentResponse]);
      toast.success("Task scheduled successfully!");
    } catch (error) {
      setMessages(prev => prev.slice(0, -1));
      toast.error("Network error. Please try again.");
      setMessages(prev => [...prev, { role: 'agent', content: "I'm having trouble connecting to my systems. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const roleColors = {
    work: 'bg-blue-900/30 text-blue-300 border-blue-500/30',
    personal: 'bg-green-900/30 text-green-300 border-green-500/30',
    side_hustle: 'bg-purple-900/30 text-purple-300 border-purple-500/30',
    study: 'bg-orange-900/30 text-orange-300 border-orange-500/30',
    health: 'bg-pink-900/30 text-pink-300 border-pink-500/30',
    other: 'bg-gray-800/50 text-gray-300 border-gray-600/30',
  };

  const priorityColors = {
    high: 'text-red-400 bg-red-900/20 border-red-900/30',
    medium: 'text-yellow-400 bg-yellow-900/20 border-yellow-900/30',
    low: 'text-green-400 bg-green-900/20 border-green-900/30',
  };

  return (
    <div className="relative flex flex-col h-[calc(100vh-60px)] w-full overflow-hidden rounded-2xl bg-black/20 backdrop-blur-lg shadow-2xl border border-white/10">

      {/* Main Chat Interface - Glassmorphism Layer */}
      <div className="relative z-30 flex flex-col h-full">
        <ScrollArea className="flex-1 px-4 lg:px-8 py-6">
          <div className="space-y-8 pb-20 max-w-4xl mx-auto">
            {messages.map((msg, idx) => (
              <div key={idx} className={cn(
                "flex items-start gap-4 animate-in slide-in-from-bottom-5 duration-500",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}>
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-lg border border-white/10 backdrop-blur-md",
                  msg.role === 'agent' ? "bg-indigo-900/80 text-indigo-300" : "bg-purple-900/60 text-purple-200"
                )}>
                  {msg.role === 'agent' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                </div>
                
                <div className={cn(
                  "flex flex-col max-w-[85%]",
                  msg.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "p-4 rounded-2xl shadow-xl border backdrop-blur-md",
                    msg.role === 'agent' 
                      ? "bg-[#1e1b4b]/80 border-white/10 text-zinc-200" 
                      : "bg-indigo-600/80 text-white border-indigo-500/30 rounded-tr-none"
                  )}>
                    {msg.isLoading ? (
                      <div className="flex items-center gap-3">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                        <span className="text-indigo-200/80 font-medium tracking-wide">Synthesizing thoughts...</span>
                      </div>
                    ) : (
                      <p className="text-[15px] leading-relaxed font-medium">{msg.content}</p>
                    )}
                  </div>

                  {msg.taskData && (
                    <Card className="mt-4 border border-white/10 shadow-2xl overflow-hidden group transition-all duration-500 bg-[#16133a]/80 backdrop-blur-xl w-full">
                      <div className={cn(
                        "h-1.5 w-full",
                        msg.taskData.task_type === 'work' ? "bg-blue-500/80" :
                        msg.taskData.task_type === 'personal' ? "bg-green-500/80" :
                        msg.taskData.task_type === 'side_hustle' ? "bg-purple-500/80" :
                        msg.taskData.task_type === 'study' ? "bg-orange-500/80" :
                        msg.taskData.task_type === 'health' ? "bg-pink-500/80" : "bg-gray-400/80"
                      )} />
                      <CardContent className="p-5 space-y-5">
                        <div className="flex justify-between items-start gap-4">
                          <h4 className="text-xl font-bold text-white tracking-wide">
                            {msg.taskData.task}
                          </h4>
                          <Badge variant="outline" className={cn("capitalize px-3 border shadow-sm backdrop-blur-sm tracking-widest", roleColors[msg.taskData.task_type])}>
                            {msg.taskData.task_type.replace('_', ' ')}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm bg-black/20 p-3 rounded-xl border border-white/5">
                          <div className="flex items-center gap-2 text-indigo-200">
                            <Calendar className="w-4 h-4" />
                            <span className="font-medium tracking-wider">{msg.taskData.date}</span>
                          </div>
                          <div className="flex items-center gap-2 text-right justify-end">
                            <Badge variant="outline" className={cn("text-[10px] uppercase font-black px-1.5 py-0 border", priorityColors[msg.taskData.priority])}>
                              {msg.taskData.priority}
                            </Badge>
                            <span className="font-bold text-white tracking-wider">{msg.taskData.final_time}</span>
                          </div>
                        </div>

                        {msg.taskData.note && (
                          <div className="p-3 bg-indigo-950/40 rounded-xl text-xs leading-relaxed border border-indigo-900/50 text-indigo-200/90 font-medium">
                            <Lightbulb className="w-3 h-3 inline mr-2 text-yellow-500 animate-pulse" />
                            {msg.taskData.note}
                          </div>
                        )}

                        {msg.taskData.event_link && (
                          <Button 
                            asChild 
                            variant="outline" 
                            size="sm" 
                            className="w-full h-10 rounded-xl border-indigo-500/30 bg-indigo-900/40 hover:bg-indigo-600/40 hover:text-white transition-all backdrop-blur-sm"
                          >
                            <a href={msg.taskData.event_link} target="_blank" rel="noopener noreferrer">
                              <LinkIcon className="w-4 h-4 mr-2" />
                              View in Calendar
                            </a>
                          </Button>
                        )}
                      </CardContent>
                      
                      {/* Quote Injection */}
                      {msg.quote && (
                        <div className="bg-black/40 px-5 py-4 border-t border-white/5 flex items-center justify-center">
                          <p className="text-sm italic text-indigo-200/80 text-center font-serif tracking-wide animate-breathe leading-relaxed">
                            "{msg.quote}"
                          </p>
                        </div>
                      )}
                    </Card>
                  )}
                </div>
              </div>
            ))}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        {/* Input Section */}
        <div className="p-4 lg:p-6 bg-black/40 backdrop-blur-2xl border-t border-white/10 space-y-4">
          <div className="max-w-4xl mx-auto space-y-4">
            {/* Suggestion Chips */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {suggestions.map((text, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(text)}
                  className="whitespace-nowrap px-4 py-2 rounded-full text-xs font-medium border border-indigo-500/20 bg-[#1e1b4b]/60 backdrop-blur-md hover:bg-indigo-600/40 hover:border-indigo-400/50 transition-all text-indigo-200 hover:text-white shadow-xl flex items-center gap-1.5"
                >
                  <Plus className="w-3 h-3" />
                  {text}
                </button>
              ))}
            </div>

            <div className="relative group">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="What are we plotting today?..."
                className="h-14 pl-5 pr-14 rounded-2xl border-white/10 bg-[#1e1b4b]/80 backdrop-blur-2xl text-white shadow-2xl focus-visible:ring-indigo-500 focus-visible:border-indigo-400 transition-all placeholder:text-indigo-200/50 font-medium"
              />
              <Button 
                size="icon" 
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="absolute right-2 top-2 h-10 w-10 rounded-xl bg-indigo-600/80 hover:bg-indigo-500 backdrop-blur-sm shadow-xl transition-all border border-white/10 text-white"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
