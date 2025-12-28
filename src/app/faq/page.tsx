import Header from '@/components/dashboard/header';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const faqItems = [
  {
    question: 'What is Financial Independence (FI)?',
    answer:
      'Financial Independence is the status of having enough income to pay one\'s living expenses for the rest of one\'s life without having to be employed or dependent on others. Income you receive without having to work for it is commonly referred to as passive income.',
  },
  {
    question: 'How does this website help me achieve FI?',
    answer:
      'This tool helps you visualize your path to FI. By inputting your current financial situation (income, expenses, assets, and debts) and making assumptions about future growth, it projects your net worth over time and estimates when you will reach your "FI Number" - the amount of money you need to be financially independent.',
  },
  {
    question: 'What is the "FI Number"?',
    answer:
      'Your FI Number is the net worth you need to achieve to be considered financially independent. It\'s most commonly calculated as 25 times your projected annual expenses at retirement. This is based on the 4% rule, which suggests you can safely withdraw 4% of your portfolio each year without depleting it.',
  },
  {
    question: 'How are the projections calculated?',
    answer:
      'The forecast uses a compound growth formula. Each month, it takes your current net worth, adds your monthly savings (income minus expenses), and applies a monthly investment growth rate. Your "FI Number" target also grows over time based on the inflation rate you provide.',
  },
  {
    question: 'What are "Market Assumptions"?',
    answer:
      'These are your estimates for how the stock market and inflation will perform over the long term. The "Investment Growth" rate is the average annual return you expect from your investments. The "Inflation Rate" is the average annual rate at which the cost of living will increase. These are long-term averages, and actual results will vary year to year.',
  },
   {
    question: 'Should I include my house in my assets?',
    answer:
      'This is a personal choice. Some people exclude their primary residence from their FI calculation because it\'s not an income-producing asset and they will always have housing costs. Others include the equity (home value minus mortgage) because it is a significant part of their net worth. For this calculator, you can choose to include it in the "Assets" section and the remaining mortgage in the "Debts & Mortgages" section.',
  },
];

export default function FaqPage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <main className="p-4 md:p-6 lg:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {faqItems.map((item, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
