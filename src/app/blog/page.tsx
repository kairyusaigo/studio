import Header from '@/components/dashboard/header';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

const blogPosts = [
  {
    title: 'Understanding the 4% Rule for a Secure Retirement',
    description: 'Dive deep into the 4% rule, its origins, how it works, and whether it\'s still a reliable strategy for financial independence in today\'s economy.',
    imageUrl: 'https://picsum.photos/seed/blog1/600/400',
    imageHint: 'finance chart',
    tags: ['Retirement', 'Investing', 'Strategy'],
    link: '#',
  },
  {
    title: 'The Power of Compound Interest: Your Best Friend on the Path to FI',
    description: 'Albert Einstein called it the eighth wonder of the world. Learn how to harness the power of compounding to accelerate your journey to financial freedom.',
    imageUrl: 'https://picsum.photos/seed/blog2/600/400',
    imageHint: 'growing plant money',
    tags: ['Investing', 'Wealth', 'Basics'],
    link: '#',
  },
  {
    title: '5 Common Financial Mistakes to Avoid in Your 20s',
    description: 'Your 20s are a critical time for building a strong financial foundation. Here are five common pitfalls to steer clear of to set yourself up for success.',
    imageUrl: 'https://picsum.photos/seed/blog3/600/400',
    imageHint: 'confused young person',
    tags: ['Budgeting', 'Mistakes', 'Youth'],
    link: '#',
  },
  {
    title: 'High-Yield Savings vs. Investing: Where to Put Your Money?',
    description: 'Struggling to decide between the safety of a HYSA and the growth potential of the stock market? We break down the pros and cons of each.',
    imageUrl: 'https://picsum.photos/seed/blog4/600/400',
    imageHint: 'fork in road',
    tags: ['Savings', 'Investing', 'Decision'],
    link: '#',
  },
  {
    title: 'How to Create a Budget That You\'ll Actually Stick To',
    description: 'Budgeting doesn\'t have to be a chore. Discover practical tips and different budgeting methods to find the one that works for your lifestyle.',
    imageUrl: 'https://picsum.photos/seed/blog5/600/400',
    imageHint: 'person writing budget',
    tags: ['Budgeting', 'Habits', 'Guide'],
    link: '#',
  },
    {
    title: 'Navigating Debt While Building Wealth',
    description: 'Is it better to aggressively pay down debt or invest? This article explores strategies for tackling debt without sacrificing your long-term wealth-building goals.',
    imageUrl: 'https://picsum.photos/seed/blog6/600/400',
    imageHint: 'balancing scale',
    tags: ['Debt', 'Investing', 'Strategy'],
    link: '#',
  },
];


export default function BlogPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="p-4 md:p-6 lg:p-8">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Financial Advice & Articles</h1>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => (
            <Card key={post.title} className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow duration-300">
              <div className="relative w-full h-48">
                 <Image src={post.imageUrl} alt={post.title} fill style={{objectFit: 'cover'}} data-ai-hint={post.imageHint} />
              </div>
              <CardHeader>
                <CardTitle>{post.title}</CardTitle>
                <CardDescription className="pt-2">{post.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                 {/* Content can go here if needed */}
              </CardContent>
              <CardFooter className="flex gap-2">
                {post.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">{tag}</Badge>
                ))}
              </CardFooter>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
