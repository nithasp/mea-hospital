import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TranslocoModule } from "@jsverse/transloco";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { AnnouncementUserViewModel, AnnouncementViewModel } from "@shared/models/view/announcement.view";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { ButtonComponent } from "@ui/button/button.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";

import { IsEmptyPipe } from "../../../../pipes/is-empty.pipe";
import { TruncatedTextComponent } from "@ui/text/truncated-text/truncated-text.component";

@Component({
	selector: "app-announcement-list",
	templateUrl: "./announcement-list.component.html",
	// styleUrls: ["./announcement-list.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent,
		InputTextComponent,
		InputDateComponent,
		InputCheckboxComponent,
		TruncatedTextComponent,
		IsEmptyPipe,
		PersonComponent,
		CommonDatePipe
	]
})
export class AnnouncementListComponent {
	@Input() announcementUserView: AnnouncementViewModel | null = null;
	@Input() isManageAnnouncement = false;

	@Output() selectionChange = new EventEmitter<{ announcmentId: string; isSelected: boolean }>();
	@Output() acknoledgementChange = new EventEmitter<string>();

	onAnnouncemnetSelection(checked: boolean) {
		this.selectionChange.emit({
			announcmentId: this.announcementUserView?.idUlid as string,
			isSelected: checked
		});
	}

	onAcknowledge() {
		// if (this.announcementUserView?.isAcknowledge){
		// 	return;
		// }
		// this.acknoledgementChange.emit(this.announcementUserView?.announcementIdUlid);
	}
}
