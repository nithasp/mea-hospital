import { CommonModule } from "@angular/common";
import { Component, Input, OnChanges, OnInit, SimpleChanges } from "@angular/core";
import { BaseUiComponent } from "@ui/shared-resources/components/base-ui.component";

import { AvatarSize } from "./avatar.type";
import { IconComponent } from "@ui/icon/icon.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { FormatDateTimePipe } from "@shared/pipes/format-date-time.pipe";
import { ImagePreviewComponent } from "../../shared/components/feature/image-preview/image-preview.component";
import { ImagePreviewV2Component } from "../../shared/components/feature/image-preview-v2/image-preview.v2.component";

@Component({
	selector: "app-avatar",
	standalone: true,
	imports: [CommonModule, IconComponent, TranslocoModule, TextBadgeComponent, FormatDateTimePipe, ImagePreviewComponent, ImagePreviewV2Component],
	templateUrl: "./avatar.component.html",
	styleUrls: ["./avatar.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class AvatarComponent extends BaseUiComponent implements OnInit, OnChanges {
	@Input() src: string | undefined = "";
	@Input() src_V2: any | undefined = "";
	@Input() noLargeImg: boolean = false;
	@Input() alt = "";
	@Input() isLazy = true;
	@Input() isRounded = true;
	@Input() isConcealPatient = false;
	@Input() size: AvatarSize = "lg";
	@Input() initials: string | null = "";
	@Input() deceasedOn: string | undefined | null;
	@Input() matTooltipClass: string = "";
	@Input() isImageV2 = false;

	hasImage = false;

	constructor() {
		super();
	}

	ngOnInit() {
		this.setProfilePic();
	}

	setProfilePic() {
		if (this.src && !this.isConcealPatient) {
			const profilePic = new Image();
			profilePic.src = this.src;
			profilePic.onerror = () => {
				this.hasImage = false;
			};
			this.hasImage = true;
		} 

		else if (this.src_V2 && !this.isConcealPatient) {
			this.hasImage = true;	
		} 
		
		else {
			this.hasImage = false;
		}
		
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["src"] && !changes["src"].firstChange) {
			this.setProfilePic();
		}
	}
}
