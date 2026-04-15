import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { generateNutritionPlan } from '@/lib/content';
import { ArrowLeft, Flame, Scale, CheckCircle2, Ban } from 'lucide-react';
import Link from 'next/link';
import NutritionSuggestionBox from '@/components/NutritionSuggestionBox';
import DietSelector from '@/components/DietSelector';

export default async function NutritionPage() {
  const session = await getSession();
  
  if (!session || !session.userId) {
    redirect('/login');
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.userId as string },
  });

  if (!profile) {
    redirect('/onboarding');
  }

  const plan = await generateNutritionPlan(profile);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Nav Header */}
        <header className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
          <Link href="/dashboard" className="text-slate-500 hover:text-slate-800 font-medium flex items-center gap-2 transition-colors">
            <ArrowLeft className="w-5 h-5" /> Back to Dashboard
          </Link>
          <DietSelector currentDiet={profile.dietType} />
        </header>

        {/* Title Block */}
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm text-center">
          <Flame className="w-12 h-12 text-orange-500 mx-auto mb-4" />
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2">Master Nutrition Plan</h1>
          <p className="text-slate-500 text-lg">Precisely targeted for <span className="font-bold text-slate-800">{profile.dailyCalories} kcal</span> daily.</p>
          
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mt-8">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <span className="text-xs font-bold text-blue-600 block tracking-widest mb-1">PROTEIN</span>
              <span className="text-2xl font-black text-slate-900">{plan.macros.protein}</span>
            </div>
            <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
              <span className="text-xs font-bold text-orange-600 block tracking-widest mb-1">CARBS</span>
              <span className="text-2xl font-black text-slate-900">{plan.macros.carbs}</span>
            </div>
            <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4">
              <span className="text-xs font-bold text-yellow-600 block tracking-widest mb-1">FATS</span>
              <span className="text-2xl font-black text-slate-900">{plan.macros.fats}</span>
            </div>
          </div>
        </div>

        {/* Recipe Structure */}
        <div>
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Scale className="text-blue-600" /> Daily Meal Structure
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plan.meals.map((meal, idx) => (
              <div key={idx} className="glass-card relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-5 text-slate-900 font-bold text-6xl italic group-hover:scale-110 transition-transform">
                  0{idx + 1}
                </div>
                <h3 className="text-lg font-black text-blue-600 uppercase tracking-widest mb-1">{meal.name}</h3>
                <h4 className="text-xl font-medium text-slate-800 mb-4 pr-12">{meal.recipe}</h4>
                <div className="flex justify-between items-center bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
                  <span className="text-sm font-medium text-slate-500">Approximate Load:</span>
                  <span className="text-lg font-bold text-orange-600">{meal.approx} kcal</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Do's and Dont's */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="glass-card border-green-200">
            <h3 className="text-lg font-bold text-green-600 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" /> Approved Staples
            </h3>
            <ul className="space-y-3">
              {plan.toEat.map(item => (
                <li key={item} className="flex items-center gap-2 text-slate-700 font-medium">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="glass-card border-red-200">
            <h3 className="text-lg font-bold text-red-600 mb-4 flex items-center gap-2">
              <Ban className="w-5 h-5" /> Strictly Disallowed
            </h3>
            <ul className="space-y-3">
              {plan.toAvoid.map(item => (
                <li key={item} className="flex items-center gap-2 text-slate-700 font-medium">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* AI Suggestion Box */}
        <NutritionSuggestionBox dietType={profile.dietType ?? 'Standard'} />

      </div>
    </div>
  );
}
