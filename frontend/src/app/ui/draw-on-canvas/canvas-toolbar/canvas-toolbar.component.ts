import { NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { IconComponent } from '@ui/icon/icon.component';

@Component({
  selector: 'app-canvas-toolbar',
  standalone: true,
  imports: [
		NgIf,
		IconComponent
	],
  templateUrl: './canvas-toolbar.component.html',
  styleUrl: './canvas-toolbar.component.scss'
})
export class CanvasToolbarComponent {
	@Input() isUndoDisabled: boolean = true;
	@Input() isRedoDisabled: boolean = true;
	@Input() allowText: boolean = true;
	@Input() isBrushActive: boolean = false;
  @Input() zoomLevel : number;

	@Output() brushClicked: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() addTextClicked: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() undoClicked: EventEmitter<void> = new EventEmitter<void>();
	@Output() redoClicked: EventEmitter<void> = new EventEmitter<void>();
	@Output() clearClicked: EventEmitter<void> = new EventEmitter<void>();
  @Output() zoomInClicked: EventEmitter<void> = new EventEmitter<void>();
  @Output() zoomOutClicked: EventEmitter<void> = new EventEmitter<void>();
  

	public brushClickHandler(): void {
		this.isBrushActive = !this.isBrushActive;

		this.brushClicked.emit(this.isBrushActive);
	}

	public addText(): void {
		this.isBrushActive = false;
		this.brushClicked.emit(this.isBrushActive);
		this.addTextClicked.emit();
	}

  public zoomIn(): void {
    this.isBrushActive = false;
    this.brushClicked.emit(this.isBrushActive);
    this.zoomInClicked.emit();
  }

  public zoomOut(): void {
    this.isBrushActive = false;
    this.brushClicked.emit(this.isBrushActive);
    this.zoomOutClicked.emit();
  }
}
