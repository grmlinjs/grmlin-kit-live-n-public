import type { TriggerRef } from '@rn-primitives/select';
import { HeartIcon, InfoIcon, PlusIcon } from 'lucide-react-native';
import * as React from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';

// The kit at Grmlin's sizes (theme-base.md, sections 2 to 4), to judge with a
// thumb. A stand-in tab until step 4 builds the real screens.

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-item">
      <Text variant="heading">{title}</Text>
      {children}
    </View>
  );
}

const PLANS = [
  { label: 'Free', value: 'free' },
  { label: 'Pro', value: 'pro' },
  { label: 'Team', value: 'team' },
];

export default function Kit() {
  const insets = useSafeAreaInsets();
  const selectRef = React.useRef<TriggerRef>(null);
  const [agreed, setAgreed] = React.useState(true);
  const [emails, setEmails] = React.useState(false);
  const [size, setSize] = React.useState('m');
  const [tab, setTab] = React.useState('week');

  return (
    <ScrollView
      className="bg-background"
      contentContainerClassName="gap-section px-screen py-section"
      keyboardShouldPersistTaps="handled">
      <Group title="Text">
        <Text variant="display">Display 34</Text>
        <Text variant="title">Title 28</Text>
        <Text variant="subheading">Subheading 18</Text>
        <Text>Body: 17 on iOS, 16 on Android. What people read.</Text>
        <Text variant="callout">Callout 15: detail lines, help, errors.</Text>
        <Text variant="muted">Muted 15: quiet, by colour not opacity.</Text>
        <Text variant="caption">Caption 13 · 2 min ago</Text>
      </Group>

      <Group title="Buttons">
        <Button size="lg">
          <Text>Main button · 52</Text>
        </Button>
        <View className="flex-row flex-wrap gap-group">
          <Button>
            <Text>Default · 44</Text>
          </Button>
          <Button variant="secondary">
            <Text>Secondary</Text>
          </Button>
          <Button variant="outline">
            <Text>Outline</Text>
          </Button>
          <Button variant="ghost">
            <Text>Ghost</Text>
          </Button>
        </View>
        <View className="flex-row flex-wrap items-center gap-group">
          <Button size="sm" variant="secondary">
            <Icon as={PlusIcon} />
            <Text>Small · 36</Text>
          </Button>
          <Button size="icon" variant="outline" accessibilityLabel="Like">
            <Icon as={HeartIcon} />
          </Button>
          <Button variant="destructive">
            <Text>Delete</Text>
          </Button>
          <Button disabled>
            <Text>Disabled</Text>
          </Button>
        </View>
      </Group>

      <Group title="Fields">
        <View className="gap-group">
          <Label nativeID="name">Name</Label>
          <Input aria-labelledby="name" placeholder="Ada Lovelace" />
        </View>
        <View className="gap-group">
          <Label nativeID="email">Email</Label>
          <Input
            aria-labelledby="email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            className="border-destructive"
          />
          <Text variant="callout" className="text-destructive">
            That doesn&apos;t look like an email address.
          </Text>
        </View>
        <View className="gap-group">
          <Label nativeID="plan">Plan</Label>
          <Select>
            <SelectTrigger ref={selectRef}>
              <SelectValue placeholder="Pick a plan" />
            </SelectTrigger>
            <SelectContent
              insets={{
                top: insets.top,
                bottom: Platform.select({ ios: insets.bottom, android: insets.bottom + 24 }),
                left: 24,
                right: 24,
              }}>
              {PLANS.map((p) => (
                <SelectItem key={p.value} label={p.label} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </View>
        <View className="gap-group">
          <Label nativeID="note">Note</Label>
          <Textarea aria-labelledby="note" placeholder="Anything we should know?" />
        </View>
      </Group>

      <Group title="Choices">
        <View className="flex-row items-center gap-item">
          <Checkbox checked={agreed} onCheckedChange={setAgreed} aria-labelledby="terms" />
          <Label nativeID="terms" onPress={() => setAgreed(!agreed)}>
            I agree to the terms
          </Label>
        </View>
        <View className="flex-row items-center justify-between">
          <Label nativeID="emails" onPress={() => setEmails(!emails)}>
            Email me news
          </Label>
          <Switch checked={emails} onCheckedChange={setEmails} aria-labelledby="emails" />
        </View>
        <RadioGroup value={size} onValueChange={setSize} className="gap-item">
          {[
            ['s', 'Small'],
            ['m', 'Medium'],
            ['l', 'Large'],
          ].map(([value, label]) => (
            <View key={value} className="flex-row items-center gap-item">
              <RadioGroupItem value={value!} aria-labelledby={`size-${value}`} />
              <Label nativeID={`size-${value}`} onPress={() => setSize(value!)}>
                {label}
              </Label>
            </View>
          ))}
        </RadioGroup>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="day" className="flex-1">
              <Text>Day</Text>
            </TabsTrigger>
            <TabsTrigger value="week" className="flex-1">
              <Text>Week</Text>
            </TabsTrigger>
            <TabsTrigger value="month" className="flex-1">
              <Text>Month</Text>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Group>

      <Group title="Cards and status">
        <Card>
          <CardHeader>
            <CardTitle>Morning run</CardTitle>
            <CardDescription>5.2 km · 28 min</CardDescription>
          </CardHeader>
          <CardContent className="gap-group">
            <Progress value={64} />
            <Text variant="caption" className="text-muted-foreground">
              64% of this week&apos;s goal
            </Text>
          </CardContent>
        </Card>
        <View className="flex-row flex-wrap items-center gap-group">
          <Avatar alt="Ada Lovelace">
            <AvatarFallback>
              <Text>AL</Text>
            </AvatarFallback>
          </Avatar>
          <Badge>
            <Text>New</Text>
          </Badge>
          <Badge variant="secondary">
            <Text>Draft</Text>
          </Badge>
          <Badge variant="destructive">
            <Text>Overdue</Text>
          </Badge>
        </View>
        <Alert icon={InfoIcon}>
          <AlertTitle>Heads up</AlertTitle>
          <AlertDescription>Alerts say what happened and what to do next.</AlertDescription>
        </Alert>
        <View className="gap-group">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-5 w-1/2" />
        </View>
      </Group>

      <Group title="Confirm">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">
              <Text>Delete trip…</Text>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this trip?</AlertDialogTitle>
              <AlertDialogDescription>
                Its bookings and notes go too. This can&apos;t be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>
                <Text>Cancel</Text>
              </AlertDialogCancel>
              <AlertDialogAction>
                <Text>Delete trip</Text>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Group>
    </ScrollView>
  );
}
