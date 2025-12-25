import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'cre8-product-selection',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section
      class="rounded-[32px] border border-accent/60 bg-surface/80 backdrop-blur-xl shadow-strong p-6 sm:p-10"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-sm text-text-muted">Step 1</p>
          <h2 class="text-3xl font-bold">Choose your canvas</h2>
          <p class="text-text-muted max-w-xl">
            Pick a base to start designing. Your choice stays with you through the session.
          </p>
        </div>
        <a
          routerLink="/"
          class="text-sm font-semibold text-white underline hover:text-accent transition"
        >
          Back to welcome
        </a>
      </div>

      <div class="mt-8 grid gap-6 sm:grid-cols-2">
        <div class="rounded-[20px] border border-white/10 bg-white/5 p-5 shadow-soft space-y-3">
          <div class="text-lg font-semibold">T-Shirt</div>
          <p class="text-text-muted text-sm">Lightweight, breathable, perfect for everyday fits.</p>
          <button
            class="px-4 py-2 rounded-full bg-gradient-to-r from-accent to-accent-2 text-black font-semibold shadow-soft hover:-translate-y-0.5 transition transform"
          >
            Select T-Shirt
          </button>
        </div>

        <div class="rounded-[20px] border border-white/10 bg-white/5 p-5 shadow-soft space-y-3">
          <div class="text-lg font-semibold">Hoodie</div>
          <p class="text-text-muted text-sm">Cozy heavyweight hoodie, premium cotton blend.</p>
          <button
            class="px-4 py-2 rounded-full bg-gradient-to-r from-accent to-accent-2 text-black font-semibold shadow-soft hover:-translate-y-0.5 transition transform"
          >
            Select Hoodie
          </button>
        </div>
      </div>
    </section>
  `,
})
export class ProductSelectionComponent {}
