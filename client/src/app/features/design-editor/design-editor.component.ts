import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Canvas, FabricImage, Point, Textbox, util, FabricObject } from 'fabric';
import { environment } from '../../../environments/environment';
import { SelectComponent, SelectOption } from '../../shared/ui/select.component';

type StoredProduct = {
  id?: string;
  frontImageUrl?: string | null;
  backImageUrl?: string | null;
};

@Component({
  selector: 'cre8-design-editor',
  standalone: true,
  imports: [CommonModule, RouterLink, HttpClientModule, FormsModule, SelectComponent],
  template: `
    <section
      class="rounded-[32px] border border-accent/60 bg-surface/80 backdrop-blur-xl shadow-strong p-4 sm:p-6 lg:p-8 grid gap-6 lg:grid-cols-[280px_1fr]"
    >
      <div class="space-y-4">
        <div class="rounded-[18px] border border-white/10 bg-white/5 p-3 shadow-soft">
          <div class="flex items-center justify-between">
            <span class="text-sm font-semibold">Designs</span>
            <a routerLink="/design" class="text-xs underline text-text-muted hover:text-white">
              Back
            </a>
          </div>
          <div class="mt-3 space-y-3">
            <div class="space-y-2">
              <button
                class="w-full px-4 py-3 rounded-[14px] bg-gradient-to-r from-accent to-accent-2 text-black font-semibold shadow-soft disabled:opacity-50 disabled:cursor-not-allowed"
                [disabled]="!designs.length"
                (click)="selectDesign(0)"
              >
                Design 01
              </button>
              <button
                *ngIf="designs.length > 1"
                class="w-full px-4 py-3 rounded-[14px] bg-gradient-to-r from-accent to-accent-2 text-black font-semibold shadow-soft disabled:opacity-50 disabled:cursor-not-allowed"
                (click)="selectDesign(1)"
              >
                Design 02
              </button>
            </div>
            <div class="space-y-2">
              <cre8-select
                label="Pick more"
                [options]="designOptions"
                [placeholder]="'Select design'"
                [(ngModel)]="selectedDesignModel"
                (ngModelChange)="onDesignSelect($event)"
              />
            </div>
          </div>
        </div>

        <div class="rounded-[18px] border border-white/10 bg-white/5 p-3 shadow-soft space-y-3">
          <div class="text-sm font-semibold">Elements</div>
          <div class="grid grid-cols-2 gap-2">
            <button
              class="px-3 py-2 rounded-[12px] bg-gradient-to-r from-accent to-accent-2 text-black font-semibold"
              (click)="rotateSelected()"
            >
              Rotate
            </button>
            <button
              class="px-3 py-2 rounded-[12px] bg-white/10 border border-white/15 text-white font-semibold"
              (click)="deleteSelected()"
            >
              Delete
            </button>
            <button
              class="px-3 py-2 rounded-[12px] bg-white/10 border border-white/15 text-white font-semibold"
              (click)="resetView()"
            >
              Reset
            </button>
          </div>
        </div>

        <div class="rounded-[18px] border border-white/10 bg-white/5 p-3 shadow-soft space-y-3">
          <div class="text-sm font-semibold">Add Text</div>
          <div class="space-y-2">
            <label class="text-xs text-text-muted">Content</label>
            <input
              type="text"
              [value]="textInput"
              (input)="textInput = $any($event.target).value"
              class="w-full rounded-[12px] bg-white/10 border border-white/15 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              placeholder="Type your text"
            />
          </div>
          <div class="space-y-2">
            <label class="text-xs text-text-muted">Font</label>
            <div class="relative">
              <cre8-select
                [options]="fontOptions"
                [placeholder]="'Select font'"
                [ngModel]="selectedFont"
                (changed)="selectedFont = $any($event)"
              />
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-xs text-text-muted">Color</label>
            <div class="flex items-center gap-3">
              <input
                type="color"
                [value]="selectedColor"
                (input)="selectedColor = $any($event.target).value"
                class="h-10 w-14 rounded cursor-pointer bg-transparent border border-white/15"
              />
              <input
                type="text"
                [value]="selectedColor"
                (input)="selectedColor = $any($event.target).value"
                class="flex-1 rounded-[12px] bg-white/10 border border-white/15 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>
          <button
            class="w-full px-4 py-3 rounded-[14px] bg-gradient-to-r from-accent to-accent-2 text-black font-semibold shadow-soft disabled:opacity-50 disabled:cursor-not-allowed"
            (click)="addText()"
            [disabled]="!textInput.trim()"
          >
            Add Text to Canvas
          </button>
        </div>
      </div>

      <div class="rounded-[28px] border border-white/10 bg-white/5 p-4 shadow-soft space-y-4">
        <div class="flex items-center justify-between">
          <div class="space-x-2">
            <button
              class="px-3 py-2 rounded-full bg-white text-black font-semibold"
              (click)="switchView('front')"
            >
              Front
            </button>
            <button
              class="px-3 py-2 rounded-full bg-white/10 border border-white/15 text-white font-semibold"
              (click)="switchView('back')"
            >
              Back
            </button>
          </div>
          <div class="text-text-muted text-sm">Zoom: {{ zoom | number: '1.1-1' }}x</div>
        </div>

        <div class="bg-[#0a0b10] rounded-[22px] border border-white/10 p-3">
          <div class="relative w-full">
            <canvas #canvas class="w-full h-[640px]"></canvas>
          </div>
        </div>

        <div class="flex flex-wrap gap-3 justify-between">
          <div class="flex gap-2">
            <button
              class="px-4 py-2 rounded-full bg-white text-black font-semibold shadow-soft"
              (click)="zoomIn()"
            >
              Zoom In
            </button>
            <button
              class="px-4 py-2 rounded-full bg-white text-black font-semibold shadow-soft"
              (click)="zoomOut()"
            >
              Zoom Out
            </button>
          </div>
          <div class="flex gap-2">
            <button class="px-4 py-2 rounded-full bg-white text-black font-semibold shadow-soft">
              Like it
            </button>
            <button
              class="px-4 py-2 rounded-full bg-gradient-to-r from-accent to-accent-2 text-black font-semibold shadow-soft"
              (click)="goToRedesign()"
            >
              Redesign
            </button>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class DesignEditorComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly designsEndpoint = `${environment.apiUrl}/api/products`;
  private readonly fallbackDesignUrl =
    'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=600&q=80';
  private readonly fallbackBackground = {
    front:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    back:
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80',
  };
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private canvas!: Canvas;
  private selectedProduct: StoredProduct | null = null;
  private viewStates: Record<'front' | 'back', any[]> = { front: [], back: [] };
  zoom = 1;
  currentView: 'front' | 'back' = 'front';
  designs: { id: string; imageUrl: string }[] = [];
  selectedDesignIndex = 0;
  selectedDesignModel: number | null = 0;
  textInput = 'Your text';
  fonts = ['Space Grotesk', 'Inter', 'Poppins', 'Roboto Mono'];
  selectedFont = this.fonts[0];
  selectedColor = '#ffffff';

  constructor(private readonly http: HttpClient, private readonly router: Router) {}

  ngOnInit(): void {
    this.selectedProduct = this.loadSelectedProduct();
  }

  ngAfterViewInit(): void {
    const targetHeight = 640;
    const parentWidth = this.canvasRef.nativeElement.parentElement?.clientWidth || 960;
    this.canvasRef.nativeElement.width = parentWidth;
    this.canvasRef.nativeElement.height = targetHeight;

    this.canvas = new Canvas(this.canvasRef.nativeElement, {
      backgroundColor: '#0b0d17',
      preserveObjectStacking: true,
      selection: true,
      width: parentWidth,
      height: targetHeight,
    });
    this.setBackgroundForView();
    this.addMockDesign();
  }

  ngOnDestroy(): void {
    this.canvas?.dispose();
  }

  private setBackgroundForView() {
    const url =
      this.currentView === 'front'
        ? this.selectedProduct?.frontImageUrl || this.fallbackBackground.front
        : this.selectedProduct?.backImageUrl || this.fallbackBackground.back;

    FabricImage.fromURL(url).then((img) => {
      const canvasWidth = this.canvas.getWidth() || 0;
      const canvasHeight = this.canvas.getHeight() || 0;
      img.scaleToWidth(canvasWidth * 0.6);
      img.set({ selectable: false, evented: false, opacity: 0.9 });
      this.canvas.set('backgroundImage', img);
      img.set({
        top: canvasHeight * 0.1,
        left: (canvasWidth - (img.getScaledWidth() || 0)) / 2,
      });
      this.canvas.requestRenderAll();
    });
  }

  addMockDesign() {
    const productId = this.selectedProduct?.id;
    if (!productId) {
      this.renderDesign(this.fallbackDesignUrl);
      return;
    }

    this.fetchDesigns(productId)
      .then((designs) => {
        this.designs = designs.map((d) => ({ id: d.id, imageUrl: d.imageUrl || this.fallbackDesignUrl }));
        const firstDesign = this.designs[0];
        this.selectedDesignIndex = 0;
        this.selectedDesignModel = 0;
        this.renderDesign(firstDesign?.imageUrl || this.fallbackDesignUrl);
        this.saveCurrentViewState();
      })
      .catch(() => this.renderDesign(this.fallbackDesignUrl));
  }

  private renderDesign(url: string) {
    if (!this.canvas) return;
    // Remove existing fabric images before adding the selected one
    this.canvas.getObjects().forEach((obj) => {
      if (obj instanceof FabricImage) {
        this.canvas.remove(obj);
      }
    });

    FabricImage.fromURL(url).then((img) => {
      img.scaleToWidth(240);
      img.set({ top: 120, left: 140, cornerColor: '#b66bff', borderColor: '#b66bff' });
      this.canvas.add(img);
      this.canvas.setActiveObject(img);
      this.canvas.requestRenderAll();
    });
  }

  private fetchDesigns(productId: string) {
    return firstValueFrom(
      this.http.get<
        { id: string; source: string; prompt?: string; imageUrl: string; elements: any; orderId?: string }[]
      >(`${this.designsEndpoint}/${productId}/designs`),
    );
  }

  private loadSelectedProduct(): StoredProduct | null {
    const stored = localStorage.getItem('selectedProduct');
    if (!stored) return null;
    try {
      return JSON.parse(stored) as StoredProduct;
    } catch {
      return null;
    }
  }

  selectDesign(index: number) {
    this.selectedDesignIndex = index;
    this.selectedDesignModel = index;
    const selected = this.designs[this.selectedDesignIndex];
    this.renderDesign(selected?.imageUrl || this.fallbackDesignUrl);
  }

  onDesignSelect(value: string | number | null) {
    const index = typeof value === 'number' ? value : Number(value);
    const safeIndex = isNaN(index) ? 0 : index;
    this.selectedDesignModel = safeIndex;
    this.selectDesign(safeIndex);
  }

  get designOptions(): SelectOption[] {
    return this.designs.map((_, i) => ({
      value: i,
      label: `Design ${i + 1}`,
    }));
  }

  get fontOptions(): SelectOption[] {
    return this.fonts.map((font) => ({ value: font, label: font }));
  }

  private saveCurrentViewState() {
    if (!this.canvas) return;
    this.viewStates[this.currentView] = this.canvas.getObjects().map((obj) => obj.toObject());
  }

  private async loadViewState(view: 'front' | 'back') {
    if (!this.canvas) return;
    const saved = this.viewStates[view];
    if (saved && saved.length) {
      const objects = await util.enlivenObjects(saved as any[]);
      this.clearCanvasObjects();
      objects.forEach((obj: FabricObject | any ) => this.canvas.add(obj));
      this.canvas.requestRenderAll();
    } else if (this.designs.length) {
      this.renderDesign(this.designs[0].imageUrl || this.fallbackDesignUrl);
    }
  }

  private clearCanvasObjects() {
    if (!this.canvas) return;
    [...this.canvas.getObjects()].forEach((obj) => this.canvas.remove(obj));
  }

  addText() {
    const text = new Textbox(this.textInput || 'Your text', {
      left: 180,
      top: 200,
      fontSize: 22,
      fill: this.selectedColor,
      fontFamily: this.selectedFont,
      borderColor: '#53e9ff',
      cornerColor: '#53e9ff',
    });
    this.canvas.add(text);
    this.canvas.setActiveObject(text);
    this.canvas.renderAll();
  }

  rotateSelected() {
    const active = this.canvas.getActiveObject();
    if (!active) return;
    active.rotate((active.angle || 0) + 15);
    this.canvas.requestRenderAll();
  }

  deleteSelected() {
    const active = this.canvas.getActiveObject();
    if (!active) return;
    this.canvas.remove(active);
    this.canvas.requestRenderAll();
  }

  resetView() {
    this.canvas.clear();
    this.setBackgroundForView();
    this.canvas.requestRenderAll();
    this.viewStates[this.currentView] = [];
  }

  switchView(view: 'front' | 'back') {
    if (!this.canvas || this.currentView === view) return;
    this.saveCurrentViewState();
    this.currentView = view;
    this.clearCanvasObjects();
    this.setBackgroundForView();
    this.loadViewState(view);
  }

  zoomIn() {
    const nextZoom = Math.min(this.zoom + 0.1, 2);
    this.zoomToCanvasCenter(nextZoom);
  }

  zoomOut() {
    const nextZoom = Math.max(this.zoom - 0.1, 0.5);
    this.zoomToCanvasCenter(nextZoom);
  }

  private zoomToCanvasCenter(scale: number) {
    if (!this.canvas) return;
    const center = new Point(this.canvas.getWidth() / 2, this.canvas.getHeight() / 2);
    this.zoom = scale;
    this.canvas.zoomToPoint(center, this.zoom);
    this.canvas.requestRenderAll();
  }

  goToRedesign() {
    this.router.navigateByUrl('/design');
  }
}
