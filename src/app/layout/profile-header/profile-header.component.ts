import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";

@Component({
	selector: "app-profile-header",
	standalone: true,
	imports: [CommonModule, TranslocoModule],
	templateUrl: "./profile-header.component.html",
	styleUrls: ["./profile-header.component.scss"]
})
export class ProfileHeaderComponent {
	@Input() classRoot: string = "";
}
