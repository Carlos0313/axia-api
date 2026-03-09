export class CreateOrganizationDto {
  name: string;
  slug: string;
  whitelabelConfig?: object; // El '?' significa que es opcional
}