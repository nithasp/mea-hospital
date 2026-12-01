/* eslint-disable prettier/prettier */
import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
	selector: "app-upload-file-cms",
	templateUrl: "./upload-file-cms.component.html",
	styleUrls: ["./upload-file-cms.component.scss"]
})
export class UploadFileCmsComponent {
	@Input() imagePath: string | null = null;
	@Output() imageSelected = new EventEmitter<File>();
	@Output() imageDeleted = new EventEmitter<void>();

	handleFileChange(event: Event) {
		const target = event.target as HTMLInputElement;
		const file = target.files?.[0];
		if (file) {
			this.imageSelected.emit(file);
		}
	}

	handleDeleteImage() {
		this.imageDeleted.emit();
	}

	handleDragOver(event: DragEvent) {
		event.preventDefault();
		event.stopPropagation();
	}

	handleDrop(event: DragEvent) {
		event.preventDefault();
		event.stopPropagation();
		const file = event.dataTransfer?.files?.[0];
		if (file) {
			this.imageSelected.emit(file);
		}
	}
}
