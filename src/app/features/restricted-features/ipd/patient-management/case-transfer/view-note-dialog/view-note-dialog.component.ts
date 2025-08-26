import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogModule } from "@angular/material/dialog";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TranslocoDirective } from "@jsverse/transloco";

@Component({
	selector: "app-view-note-dialog",
	templateUrl: "./view-note-dialog.component.html",
	standalone: true,
	imports: [ButtonComponent, IconComponent, MatDialogModule, TranslocoDirective],
	styleUrls: ["./view-note-dialog.component.scss"]
})
export class ViewNoteDialogComponent {
	constructor(@Inject(MAT_DIALOG_DATA) public data: { note: string }) {}
}
