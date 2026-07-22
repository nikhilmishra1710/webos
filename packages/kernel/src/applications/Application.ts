

export interface Application {
    id: string;
    name: string;
    version: string;
    icon?: React.ComponentType;
    component: React.ComponentType;
}