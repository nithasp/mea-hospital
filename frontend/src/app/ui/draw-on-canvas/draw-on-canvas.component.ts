import { AfterViewInit, Component, ElementRef, Inject, Input, OnChanges, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from "@angular/material/button";
import { fabric } from 'fabric';
import { CommonModule } from '@angular/common';
import { IconComponent } from '@ui/icon/icon.component';
import { PopoverModule } from '@ui/popover/popover.module';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { ChipSetComponent } from '@ui/chips/chip-set/chip-set.component';
import { LoaderContentComponent } from '@ui/loaders/loader-content/loader-content.component';
import { ScrollDirective } from '@shared/directives/scroll.directive';
import { BlockEmptyComponent } from '@ui/blocks/block-empty/block-empty.component';
import { InputCheckboxComponent } from '@ui/controls/input-checkbox/input-checkbox.component';
import { DialogComponent } from '@ui/dialogs/dialog/dialog.component';
import { ButtonComponent } from '@ui/button/button.component';
import { CanvasToolbarComponent } from './canvas-toolbar/canvas-toolbar.component';

@Component({
  selector: 'app-draw-on-canvas',
  standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ui" },],
  imports: [
    CommonModule,
    IconComponent,
    PopoverModule,
    BlockEmptyComponent,
    ScrollDirective,
    LoaderContentComponent,
    InputCheckboxComponent,
    ChipSetComponent,
    TranslocoModule,
    MatButtonModule,
		DialogComponent,
		ButtonComponent,
		IconComponent,
		CanvasToolbarComponent
  ],
  templateUrl: './draw-on-canvas.component.html',
	styleUrl: './draw-on-canvas.component.scss'
})
export class DrawOnCanvasComponent implements AfterViewInit {
  @ViewChild('canvas') canvasElement: ElementRef<HTMLCanvasElement> | undefined;
  private canvas: fabric.Canvas | null = null;
	public allEvents: fabric.IEvent<MouseEvent>[] = [];
	public addedEvents: fabric.IEvent<MouseEvent>[] = [];
	public removedEvents: fabric.IEvent<MouseEvent>[] = [];
	private canvasImage: fabric.Image | null;
	public isBrushActive: boolean;
  public zoomLevel : number = 1;
  public isPanning = false;
  public lastPosX = 0;
  public lastPosY = 0;

  constructor(
    public dialogRef: MatDialogRef<DrawOnCanvasComponent>,
    @Inject(MAT_DIALOG_DATA)
		public data: {
      imageSrc: string;
    }
  ) { }

  ngAfterViewInit(): void {
    this.initImage();
  }

  public initImage() {
    if (this.canvasElement) {
      this.canvas = new fabric.Canvas(this.canvasElement.nativeElement);

      if (this.data.imageSrc != null) {
        let imgObj = new Image();
        imgObj.src = this.data.imageSrc;

        imgObj.onload = () => {
          let fabricImage = this.loadImage(imgObj);

          this.canvas!.add(fabricImage);

					this.listenToCanvasChanges();
        }

      }

    }
  }

	private loadImage(imgObj: HTMLImageElement): fabric.Image{
		let fabricImage = new fabric.Image(imgObj, {
			originX: "left",
			originY: "top",
			lockMovementX: true,
			lockMovementY: true,
			lockRotation: true,
			lockScalingFlip: true,
			lockScalingX: true,
			lockScalingY: true,
			lockSkewingX: true,
			lockSkewingY: true,
			lockUniScaling: true,
			selectable: false,
		});

		const canvasWidth = this.canvas!.getWidth();
		const canvasHeight = this.canvas!.getHeight();

		fabricImage.scaleToWidth(canvasWidth);

		if (fabricImage.height! > canvasHeight) {
			fabricImage.scaleToHeight(canvasHeight);
		}

		fabricImage.set({
			left: (canvasWidth - fabricImage.width! * fabricImage.scaleX!) / 2,
			top: (canvasHeight - fabricImage.height! * fabricImage.scaleY!) / 2,
		});

		this.canvasImage = fabricImage;

		return fabricImage;
	}

	private listenToCanvasChanges(): void {
		this.canvas!.on("object:added", (event: fabric.IEvent<MouseEvent>) => {
			this.allEvents.push(event);
			this.addedEvents.push(event);
			this.removedEvents = [];
		});

		this.canvas!.on("object:modified", (event: fabric.IEvent<MouseEvent>) => {
			this.allEvents.push(event);
			this.removedEvents = [];
		});
	}

  public mouseDownCallBack(event: fabric.IEvent<MouseEvent>){
		this.isPanning = true;
		const evt = event.e;
		this.lastPosX = evt.clientX;
		this.lastPosY = evt.clientY;
  }

  public mouseMoveCallBack(event: fabric.IEvent<MouseEvent>){
		if (this.isPanning) {
			const e = event.e;
			const vpt = this.canvas!.viewportTransform!;

			vpt[4] += e.clientX - this.lastPosX;
			vpt[5] += e.clientY - this.lastPosY;

			this.canvas!.setViewportTransform(vpt);

			this.lastPosX = e.clientX;
			this.lastPosY = e.clientY;
		}
  }

  public mouseUpCallback(event: fabric.IEvent<MouseEvent>){
    this.isPanning = false;
  }

  exportImage(): void {
    if (this.canvas) {
			this.setZoom(1);
      const dataUrl = this.canvas.toDataURL();
      this.closeDialog(dataUrl);
    }
	}

	public handleBrushClick(isBrushActive: boolean) {
		if(!this.canvas) return;

		this.canvas.isDrawingMode = isBrushActive;
		this.isBrushActive = isBrushActive;

		if(isBrushActive) {
			this.canvas.freeDrawingBrush = new fabric.PencilBrush(this.canvas);
			this.canvas.freeDrawingBrush.width = 5;
			this.canvas.freeDrawingBrush.color = '#000000';
      this.removeMouseEventListeners();

		}else if(this.zoomLevel > 1){
      this.addMouseEventListeners();
    }
	}

  public addMouseEventListeners(){
    this.canvas!.on("mouse:down", this.mouseDownCallBack.bind(this));
    this.canvas!.on("mouse:move", this.mouseMoveCallBack.bind(this));
    this.canvas!.on("mouse:up", this.mouseUpCallback.bind(this));
  }

  public removeMouseEventListeners(){
    this.canvas!.off('mouse:down');
    this.canvas!.off('mouse:up');
    this.canvas!.off('mouse:move');
  }

	public addTextBox() {
		if(!this.canvas) return;

		var textbox = new fabric.Textbox("Placeholder text", {
			left: 50,
			top: 50,
			width: 150,
			fontSize: 20,
		});

		this.canvas.add(textbox);
	}

	public handleUndoClick() {
		if(!this.canvas || !this.allEvents.length) return;
		var lastItemIndex = (this.canvas.getObjects().length - 1);
		var item = this.canvas.item(lastItemIndex);

		this.canvas.remove(item as any);
		this.canvas.renderAll();

		const removedItem = this.allEvents.pop();

		if(removedItem) this.removedEvents.push(removedItem);
	}

	public handleRedoClick() {
		if(!this.canvas) return;
		const redoItem = this.removedEvents.pop();

		if(redoItem) {
			this.allEvents.push(redoItem);
			this.canvas.add(redoItem.target as fabric.Object)
		}
	}

	public handleClearClick() {
		if(!this.canvas) return;

		const eventsList = [...this.addedEvents];

		for(let item of eventsList) this.handleUndoClick();

		this.allEvents = [];
		this.addedEvents = [];
		this.removedEvents = [];
		this.isBrushActive = false;
    this.setZoom(1);
    this.removeMouseEventListeners();
	}


  public setZoom(level: number) {
    this.zoomLevel = level;
    this.canvas!.setZoom(this.zoomLevel);

    if(this.zoomLevel > 1) {
      this.addMouseEventListeners();
    }else{
      this.canvas!.setViewportTransform([1, 0, 0, 1, 0, 0]);

      const canvasWidth = this.canvas!.getWidth();
      const canvasHeight = this.canvas!.getHeight();

      const imgWidth = this.canvasImage!.width! * this.canvasImage!.scaleX!;
      const imgHeight = this.canvasImage!.height! * this.canvasImage!.scaleY!;

      if (imgWidth > canvasWidth || imgHeight > canvasHeight) {
        const scaleFactor = Math.min(canvasWidth / imgWidth, canvasHeight / imgHeight);
        this.canvasImage!.scale(scaleFactor);

        this.canvasImage!.set({
          left: (canvasWidth - this.canvasImage!.width! * this.canvasImage!.scaleX!) / 2,
          top: (canvasHeight - this.canvasImage!.height! * this.canvasImage!.scaleY!) / 2,
        });
      }
      this.canvas!.renderAll();
      this.removeMouseEventListeners();
    }

  }

  handleZoomIn(){
		if(!this.canvas) return;


    if(this.zoomLevel <= 2) {
      this.setZoom(this.zoomLevel * 1.1);
    }
  }

  handleZoomOut(){
    if(!this.canvas) return;

    if (this.zoomLevel > 1){
      this.setZoom(this.zoomLevel / 1.1);
    }
  }


	public closeDialog(res: string | null = null) {
		this.dialogRef.close(res);
	}

}
