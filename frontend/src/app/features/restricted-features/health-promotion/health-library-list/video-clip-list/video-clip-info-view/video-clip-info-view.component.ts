import { Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

import { IStatus } from "../../../core/interfaces/http/IStatus";
import { VideoClipForm } from "../../../core/models/forms/video-clip.form";
import { convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

@Component({
	selector: "app-video-clip-info-view",
	templateUrl: "./video-clip-info-view.component.html",
	styleUrls: ["./video-clip-info-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class VideoClipInfoViewComponent {
	@Input() formGroupVideoClip: FormGroup<VideoClipForm>;
	@Input() statusOptions: AutoCompleteOption<IStatus>[] = [];
	@Input() previewYoutubeLink: string = "https://img.youtube.com/vi/0.jpg";

	renderStatusName(status: number) {
		const findData = this.statusOptions.find(e => e.id === status);
		if (findData) {
			return findData.value as string;
		}
		return "";
	}

  convertDateTimeToBuddhistFormat(dateValue: Date) {
    return  convertDateTimeToBuddhistFormat(dateValue, DAYJS_DATE_FORMAT_SLASH)
  }
}
