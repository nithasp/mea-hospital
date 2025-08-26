import { Directive, EventEmitter, HostListener, Output } from "@angular/core";

@Directive({
	selector: "[appFileDragDrop]",
	standalone: true
})
export class FileDragDropDirective {
	// @HostBinding('class.fileover') fileOver: boolean;
	@Output() fileDropped = new EventEmitter<any>();

	// Dragover listener
	@HostListener("dragover", ["$event"]) onDragOver(evt: DragEvent) {
		evt.preventDefault();
		evt.stopPropagation();
		// this.fileOver = true;
	}

	// Dragleave listener
	@HostListener("dragleave", ["$event"])
	public onDragLeave(evt: DragEvent) {
		evt.preventDefault();
		evt.stopPropagation();
		// this.fileOver = false;
	}

	// Drop listener
	@HostListener("drop", ["$event"])
	public ondrop(evt: DragEvent) {
		evt.preventDefault();
		evt.stopPropagation();
		// this.fileOver = false;
		const files = evt.dataTransfer?.files || [];
		if (files.length > 0) {
			this.fileDropped.emit(files);
		}
	}
}
