'use client';

import { useState } from 'react';
import { PosProductGrid } from './PosProductGrid';
import { PosCart } from './PosCart';

export function PosClient() {
  return (
    <div className="h-screen flex flex-col">
      <header className="bg-background border-b p-4">
        <h1 className="text-2xl font-bold font-headline">Point of Sale (POS)</h1>
      </header>
      <div className="flex-grow flex flex-col lg:flex-row overflow-hidden">
        <main className="flex-grow lg:w-2/3 xl:w-3/4 p-4 overflow-y-auto">
          <PosProductGrid />
        </main>
        <aside className="lg:w-1/3 xl:w-1/4 bg-card border-l flex flex-col">
          <PosCart />
        </aside>
      </div>
    </div>
  );
}
