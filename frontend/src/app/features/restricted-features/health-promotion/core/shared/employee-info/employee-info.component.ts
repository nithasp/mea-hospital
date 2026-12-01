import { EmployeeForm } from "src/app/features/restricted-features/patient-referral/core/models/forms/employee.form";

import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { FormGroup, ReactiveFormsModule } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { formatToThaiDate } from "@shared/functions/date.functions";
import { formatPhoneNumber, formatThaiCitizenID } from "@shared/functions/utility.functions";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";
import { AvatarComponent } from "@ui/avatar/avatar.component";
import { CardComponent } from "@ui/cards/card/card.component";

@Component({
  selector: 'app-employee-info',
  templateUrl: './employee-info.component.html',
  styleUrls: ['./employee-info.component.scss'],
  standalone: true,
  imports: [
		CommonModule,
		ReactiveFormsModule,
		TranslocoModule,
		BlockInfoComponent,
		ButtonComponent,
		InputTextComponent,
		IconComponent,
		TextInfoComponent,
		IsEmptyPipe,
    AvatarComponent,
    CardComponent
	],
})
export class EmployeeInfoComponent {
	@Input() formGroupEmp: FormGroup<EmployeeForm>;
	@Input() isViewMode: boolean;

	formatThaiCitizenID = formatThaiCitizenID;
	formatPhoneNumber = formatPhoneNumber;
	formatToThaiDate = formatToThaiDate;
}
