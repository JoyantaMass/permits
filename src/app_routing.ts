import express from "express";
const app = express();

import  { auth_routing } from "./domain/auth/route/auth_routes_admin";
import { acl_routing } from "./domain/acl/route/acl_routes_admin";
import { master_routing_admin } from "./domain/master/route/master_routes_admin";
import { app_auth_routing } from "./domain/auth/route/auth_routes_app";
import { master_routing_app } from "./domain/master/route/master_routes_app";
import { acl_routing_app } from "./domain/acl/route/acl_routes_app";
import { notification_routing_app } from "./domain/notification/route/notification_routes_app";
import { permit_routing_web } from "./domain/permit/route/permit_routes_web";
import { common_routing } from "./domain/common/route/common_routes";

app.use('/admin/auth', auth_routing);

app.use('/app/auth', app_auth_routing);

app.use('/admin/acl', acl_routing);

app.use('/app/acl', acl_routing_app);

app.use('/admin/master', master_routing_admin);

app.use('/app/master', master_routing_app);

app.use('/app/notification', notification_routing_app);

app.use('/web/permit', permit_routing_web);

app.use('/common', common_routing);

export const app_route = app;
