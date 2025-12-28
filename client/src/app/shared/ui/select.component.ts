import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  forwardRef,
  Input,
  Output,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface SelectOption {
  value: string | number;
  label: string;
}

@Component({
  selector: 'cre8-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="grid gap-2">
      <label class="font-semibold text-sm" *ngIf="label">{{ label }}</label>
      <div
        class="relative rounded-[18px] border border-white/10 bg-white/5 focus-within:ring-2 focus-within:ring-accent transition"
      >
        <select
          class="w-full appearance-none bg-transparent px-4 py-3 text-white focus:outline-none"
          [ngModel]="value"
          (ngModelChange)="onSelect($event)"
          [disabled]="disabled"
        >
          <option class="bg-surface text-white" [value]="null" disabled [selected]="value === null">
            {{ placeholder || 'Select option' }}
          </option>
          <option
            *ngFor="let option of options"
            class="bg-surface text-white"
            [ngValue]="option.value"
          >
            {{ option.label }}
          </option>
        </select>
        <span class="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/70">
          ▾
        </span>
      </div>
    </div>
  `,
  styles: [
    `
      :host select option {
        background: #0b0d17;
        color: #ffffff;
      }
      :host select option:checked {
        background: linear-gradient(135deg, #b66bff, #53e9ff);
        color: #0a0b10;
      }
      :host select option:hover,
      :host select option:focus {
        background: #121528;
        color: #ffffff;
      }
    `,
  ],
})
export class SelectComponent implements ControlValueAccessor {
  @Input() label?: string;
  @Input() placeholder?: string;
  @Input() options: SelectOption[] = [];
  @Output() changed = new EventEmitter<string | number | null>();

  value: string | number | null = null;
  disabled = false;

  private onChange: (value: string | number | null) => void = () => {};
  private onTouched: () => void = () => {};

  onSelect(val: string | number | null) {
    this.value = val;
    this.onChange(val);
    this.onTouched();
    this.changed.emit(val);
  }

  writeValue(val: string | number | null): void {
    this.value = val ?? null;
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
