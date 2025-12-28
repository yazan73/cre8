import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Canvas, FabricImage, Point, Textbox } from 'fabric';

@Component({
  selector: 'cre8-design-editor',
  standalone: true,
  imports: [CommonModule, RouterLink],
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
          <div class="mt-3 space-y-2">
            <button
              class="w-full px-4 py-3 rounded-[14px] bg-gradient-to-r from-accent to-accent-2 text-black font-semibold shadow-soft"
              (click)="addMockDesign()"
            >
              Design 01
            </button>
            <div
              class="w-full px-4 py-3 rounded-[14px] border border-white/10 bg-white/5 text-left text-text-muted"
            >
              Add Design
            </div>
          </div>
        </div>

        <div class="rounded-[18px] border border-white/10 bg-white/5 p-3 shadow-soft space-y-3">
          <div class="text-sm font-semibold">Elements</div>
          <div class="grid grid-cols-2 gap-2">
            <button
              class="px-3 py-2 rounded-[12px] bg-white text-black font-semibold"
              (click)="addText()"
            >
              Add Text
            </button>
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
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private canvas!: Canvas;
  zoom = 1;
  currentView: 'front' | 'back' = 'back';

  ngOnInit(): void {}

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
    const map: Record<string, string> = {
      front:
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
      back:
        'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80',
    };
    FabricImage.fromURL(map[this.currentView]).then((img) => {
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
    const designUrl =
      'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=600&q=80';
    FabricImage.fromURL(designUrl).then((img) => {
      img.scaleToWidth(240);
      img.set({ top: 120, left: 140, cornerColor: '#b66bff', borderColor: '#b66bff' });
      this.canvas.add(img);
      this.canvas.setActiveObject(img);
      this.canvas.requestRenderAll();
    });
  }

  addText() {
    const text = new Textbox('Your text', {
      left: 180,
      top: 200,
      fontSize: 22,
      fill: '#ffffff',
      fontFamily: 'Space Grotesk',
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
  }

  switchView(view: 'front' | 'back') {
    this.currentView = view;
    this.resetView();
    this.addMockDesign();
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
}
