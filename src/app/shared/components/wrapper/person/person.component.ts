import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { MatTooltipModule } from "@angular/material/tooltip";
import { NameDisplayType } from "@shared/models/computed-types/types";
import { Person } from "@shared/models/view/person.view";
import { ConcealPatientPipe } from "@shared/pipes/conceal-patient.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { NameTranslationPipe } from "@shared/pipes/name-translation.pipe";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { AvatarSize } from "@ui/avatar/avatar.type";

@Component({
	selector: "app-person",
	standalone: true,
	imports: [CommonModule, NameTranslationPipe, AvatarComponent, IsEmptyPipe, MatTooltipModule, ConcealPatientPipe],
	templateUrl: "./person.component.html",
	styleUrls: ["./person.component.scss"]
})
export class PersonComponent {
	@Input() displayType: "image" | "name" = "name";
	@Input() data?: Person;
	@Input() isConceal = false;
	@Input() nameDisplayType?: NameDisplayType = "firstLastWithInitials";
	@Input() avatarSize: AvatarSize = "md";
	@Input() styleClass: string = "";
	@Input() showTooltip: boolean = false;
	@Input() titleStyleClass: string = "";
	@Input() isRounded: boolean = true;
	@Input() forceChange = false;
  @Input() showDeceasedOn = false;
}
